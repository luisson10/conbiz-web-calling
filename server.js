import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import fs from 'fs';
import dotenv from 'dotenv';
import jwt from 'jsonwebtoken';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3000;
const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key-change-in-production';

// Middleware
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// ===============================================================================
// CONFIGURATION PARSING FROM .ENV
// ===============================================================================

// Parse clients from environment variables
function parseClientsFromEnv() {
  const clients = {};

  // Find all CLIENT_X_NAME variables
  const clientMatches = Object.keys(process.env).filter(key =>
    key.match(/^CLIENT_\d+_NAME$/)
  );

  clientMatches.forEach(nameKey => {
    const clientNum = nameKey.match(/CLIENT_(\d+)_NAME/)[1];
    const clientId = `client-${clientNum}`;

    const name = process.env[`CLIENT_${clientNum}_NAME`];
    const password = process.env[`CLIENT_${clientNum}_PASSWORD`];
    const agentString = process.env[`CLIENT_${clientNum}_AGENTS`];

    if (name && password && agentString) {
      clients[clientId] = {
        clientId: clientId,
        name: name,
        password: password,
        agents: agentString.split(',').map(a => a.trim())
      };
    }
  });

  return clients;
}

// Parse agents from environment variables
function parseAgentsFromEnv() {
  const agents = {};

  // Find all AGENT_X_NAME variables
  const agentMatches = Object.keys(process.env).filter(key =>
    key.match(/^AGENT_\w+_NAME$/)
  );

  agentMatches.forEach(nameKey => {
    const agentId = nameKey.match(/AGENT_(\w+)_NAME/)[1].toLowerCase();
    const agentKeyPrefix = `AGENT_${agentId.toUpperCase()}`;

    const name = process.env[`${agentKeyPrefix}_NAME`];
    const sipUri = process.env[`${agentKeyPrefix}_SIP_URI`] || '';
    const n8nWebhook = process.env[`${agentKeyPrefix}_N8N_WEBHOOK`];

    if (name && n8nWebhook) {
      agents[`agent-${agentId}`] = {
        id: `agent-${agentId}`,
        name: name,
        sipUri: sipUri.replace('@sip.vapi.ai', '') || '', // Remove @sip.vapi.ai suffix for display
        n8nWebhook: n8nWebhook
      };
    }
  });

  return agents;
}

// Load configuration
const CLIENTS = parseClientsFromEnv();
const AGENTS = parseAgentsFromEnv();

console.log('✓ Loaded', Object.keys(CLIENTS).length, 'clients');
console.log('✓ Loaded', Object.keys(AGENTS).length, 'agents');

if (Object.keys(CLIENTS).length === 0) {
  console.warn('⚠ No clients configured. Add CLIENT_X_NAME, CLIENT_X_PASSWORD, CLIENT_X_AGENTS to .env');
}

if (Object.keys(AGENTS).length === 0) {
  console.warn('⚠ No agents configured. Add AGENT_X_NAME, AGENT_X_SIP_URI, AGENT_X_N8N_WEBHOOK to .env');
}

// ===============================================================================
// AUTHENTICATION MIDDLEWARE
// ===============================================================================

function verifyToken(req, res, next) {
  const token = req.headers.authorization?.split(' ')[1];

  if (!token) {
    return res.status(401).json({ error: 'No token provided' });
  }

  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    req.clientId = decoded.clientId;
    next();
  } catch (error) {
    return res.status(401).json({ error: 'Invalid token' });
  }
}

// ===============================================================================
// AUTHENTICATION ROUTES
// ===============================================================================

// Login endpoint
app.post('/api/auth/login', (req, res) => {
  const { clientId, password } = req.body;

  if (!clientId || !password) {
    return res.status(400).json({ error: 'Client ID and password are required' });
  }

  const client = CLIENTS[clientId];

  if (!client) {
    return res.status(401).json({ error: 'Invalid client ID' });
  }

  if (client.password !== password) {
    return res.status(401).json({ error: 'Invalid password' });
  }

  // Get agents for this client
  const clientAgents = client.agents
    .map(agentId => AGENTS[agentId])
    .filter(agent => agent); // Filter out any undefined agents

  if (clientAgents.length === 0) {
    return res.status(500).json({ error: 'No agents configured for this client' });
  }

  // Create JWT token
  const token = jwt.sign(
    { clientId: clientId, name: client.name },
    JWT_SECRET,
    { expiresIn: '24h' }
  );

  res.json({
    token: token,
    clientId: clientId,
    clientName: client.name,
    agents: clientAgents
  });
});

// ===============================================================================
// AGENT ROUTES (AUTHENTICATED)
// ===============================================================================

// Get agents for authenticated client
app.get('/api/clients/agents', verifyToken, (req, res) => {
  const client = CLIENTS[req.clientId];

  if (!client) {
    return res.status(404).json({ error: 'Client not found' });
  }

  const clientAgents = client.agents
    .map(agentId => AGENTS[agentId])
    .filter(agent => agent);

  res.json(clientAgents);
});

// Get single agent for authenticated client
app.get('/api/clients/agents/:agentId', verifyToken, (req, res) => {
  const client = CLIENTS[req.clientId];

  if (!client) {
    return res.status(404).json({ error: 'Client not found' });
  }

  if (!client.agents.includes(req.params.agentId)) {
    return res.status(403).json({ error: 'Access denied to this agent' });
  }

  const agent = AGENTS[req.params.agentId];

  if (!agent) {
    return res.status(404).json({ error: 'Agent not found' });
  }

  res.json(agent);
});

// Get n8n webhook URL for agent
app.post('/api/clients/call/start', verifyToken, (req, res) => {
  const { agentId } = req.body;
  const client = CLIENTS[req.clientId];

  if (!client) {
    return res.status(404).json({ error: 'Client not found' });
  }

  if (!client.agents.includes(agentId)) {
    return res.status(403).json({ error: 'Access denied to this agent' });
  }

  const agent = AGENTS[agentId];

  if (!agent) {
    return res.status(404).json({ error: 'Agent not found' });
  }

  // Return agent info including n8n webhook URL
  res.json({
    agentId: agentId,
    agentName: agent.name,
    n8nWebhook: agent.n8nWebhook,
    clientId: req.clientId,
    clientName: client.name
  });
});

// ===============================================================================
// REDIRECT ROUTES
// ===============================================================================

// Redirect root to login
app.get('/', (req, res) => {
  res.redirect('/login.html');
});

// Start server
app.listen(PORT, () => {
  console.log(`\n${'='.repeat(70)}`);
  console.log(`  🚀 Vapi Multi-Tenant Web Calling Server`);
  console.log(`${'='.repeat(70)}`);
  console.log(`  Server running on port ${PORT}`);
  console.log(`  Login: http://localhost:${PORT}/login.html`);
  console.log(`  App: http://localhost:${PORT}/app.html`);
  console.log(`${'='.repeat(70)}\n`);
});
