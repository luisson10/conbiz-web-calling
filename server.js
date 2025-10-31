import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import fs from 'fs';
import dotenv from 'dotenv';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3000;
const DATA_DIR = path.join(__dirname, 'data');
const AGENTS_FILE = path.join(DATA_DIR, 'agents.json');

// Ensure data directory exists
if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

// Ensure agents.json exists
if (!fs.existsSync(AGENTS_FILE)) {
  const defaultAgents = {
    agents: [
      {
        id: 'agent-1',
        name: 'Support Agent',
        description: '24/7 customer support assistance',
        systemPrompt: 'You are a helpful and professional customer support agent. Answer questions clearly and provide solutions to customer problems.',
        voiceId: '21m00Tcm4TlvDq8ikWAM',
        firstMessage: 'Hello! Thanks for contacting support. How can I help you today?',
        model: 'gpt-4'
      },
      {
        id: 'agent-2',
        name: 'Sales Agent',
        description: 'Help with product information and sales',
        systemPrompt: 'You are an enthusiastic and knowledgeable sales agent. Help customers learn about our products and services. Be friendly and answer any questions they have.',
        voiceId: 'z9f51g6pIlharuA4eyWr',
        firstMessage: 'Hi there! Welcome! I\'m here to help you learn about our amazing products. What interests you?',
        model: 'gpt-4'
      },
      {
        id: 'agent-3',
        name: 'Scheduling Agent',
        description: 'Schedule appointments and meetings',
        systemPrompt: 'You are a professional scheduling assistant. Help customers find available times and book appointments. Be polite and efficient.',
        voiceId: '8YlLYLuEBZEh1rBMd5Ty',
        firstMessage: 'Hello! I can help you schedule an appointment. What time works best for you?',
        model: 'gpt-4'
      }
    ]
  };
  fs.writeFileSync(AGENTS_FILE, JSON.stringify(defaultAgents, null, 2));
}

// Middleware
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// Load agents from file
function loadAgents() {
  try {
    const data = fs.readFileSync(AGENTS_FILE, 'utf8');
    return JSON.parse(data).agents || [];
  } catch (error) {
    console.error('Error loading agents:', error);
    return [];
  }
}

// Save agents to file
function saveAgents(agents) {
  try {
    fs.writeFileSync(AGENTS_FILE, JSON.stringify({ agents }, null, 2));
    return true;
  } catch (error) {
    console.error('Error saving agents:', error);
    return false;
  }
}

// API Routes

// Get all agents
app.get('/api/agents', (req, res) => {
  const agents = loadAgents();
  res.json(agents);
});

// Get single agent
app.get('/api/agents/:id', (req, res) => {
  const agents = loadAgents();
  const agent = agents.find(a => a.id === req.params.id);
  if (!agent) {
    return res.status(404).json({ error: 'Agent not found' });
  }
  res.json(agent);
});

// Create new agent
app.post('/api/agents', (req, res) => {
  const { name, description, systemPrompt, voiceId, firstMessage, model } = req.body;

  if (!name || !systemPrompt) {
    return res.status(400).json({ error: 'Name and systemPrompt are required' });
  }

  const agents = loadAgents();
  const newAgent = {
    id: `agent-${Date.now()}`,
    name,
    description: description || '',
    systemPrompt,
    voiceId: voiceId || '21m00Tcm4TlvDq8ikWAM',
    firstMessage: firstMessage || 'Hello! How can I help you?',
    model: model || 'gpt-4'
  };

  agents.push(newAgent);
  if (saveAgents(agents)) {
    res.status(201).json(newAgent);
  } else {
    res.status(500).json({ error: 'Failed to save agent' });
  }
});

// Update agent
app.put('/api/agents/:id', (req, res) => {
  const { name, description, systemPrompt, voiceId, firstMessage, model } = req.body;
  const agents = loadAgents();
  const index = agents.findIndex(a => a.id === req.params.id);

  if (index === -1) {
    return res.status(404).json({ error: 'Agent not found' });
  }

  agents[index] = {
    ...agents[index],
    ...(name && { name }),
    ...(description !== undefined && { description }),
    ...(systemPrompt && { systemPrompt }),
    ...(voiceId && { voiceId }),
    ...(firstMessage && { firstMessage }),
    ...(model && { model })
  };

  if (saveAgents(agents)) {
    res.json(agents[index]);
  } else {
    res.status(500).json({ error: 'Failed to update agent' });
  }
});

// Delete agent
app.delete('/api/agents/:id', (req, res) => {
  const agents = loadAgents();
  const index = agents.findIndex(a => a.id === req.params.id);

  if (index === -1) {
    return res.status(404).json({ error: 'Agent not found' });
  }

  const deleted = agents.splice(index, 1);
  if (saveAgents(agents)) {
    res.json(deleted[0]);
  } else {
    res.status(500).json({ error: 'Failed to delete agent' });
  }
});

// Start server
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
  console.log(`Open http://localhost:${PORT} in your browser`);
});
