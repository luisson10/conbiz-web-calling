// Configuration
const VAPI_PUBLIC_KEY = '1d137768-5f18-4916-acbc-ad4241b2524d';

// Global state
let vapi = null;
let authToken = null;
let clientId = null;
let clientName = null;
let agents = [];
let isCallActive = false;

// ===============================================================================
// AUTHENTICATION
// ===============================================================================

function checkAuth() {
  authToken = localStorage.getItem('authToken');
  clientId = localStorage.getItem('clientId');
  clientName = localStorage.getItem('clientName');

  if (!authToken || !clientId) {
    console.log('Not authenticated, redirecting to login');
    window.location.href = '/login.html';
    return false;
  }

  return true;
}

function handleLogout() {
  localStorage.removeItem('authToken');
  localStorage.removeItem('clientId');
  localStorage.removeItem('clientName');
  window.location.href = '/login.html';
}

// ===============================================================================
// VAPI SDK INITIALIZATION
// ===============================================================================

function initializeVapi() {
  // Wait for Vapi SDK to be loaded from CDN
  if (!window.VapiLoaded || !window.vapiSDK) {
    console.log('Waiting for Vapi SDK to load from CDN...');
    setTimeout(initializeVapi, 100);
    return;
  }

  try {
    console.log('Initializing Vapi SDK with public key');
    vapi = window.vapiSDK.run({
      apiKey: VAPI_PUBLIC_KEY,
      config: {}
    });
    setupVapiEventListeners();
    console.log('✓ Vapi SDK initialized successfully');
  } catch (error) {
    console.error('Failed to initialize Vapi:', error);
    showError('Failed to initialize Vapi. Please refresh the page.');
  }
}

function setupVapiEventListeners() {
  if (!vapi) return;

  vapi.on('call-start', () => {
    console.log('Call started');
    isCallActive = true;
    updateCallStatus();
  });

  vapi.on('call-end', () => {
    console.log('Call ended');
    isCallActive = false;
    updateCallStatus();
    clearTranscript();
  });

  vapi.on('speech-start', () => {
    console.log('Speech started');
  });

  vapi.on('speech-end', () => {
    console.log('Speech ended');
  });

  vapi.on('message', (message) => {
    console.log('Message:', message);

    if (message.type === 'transcript') {
      addTranscriptLine(message.role, message.transcript);
    }
  });

  vapi.on('error', (error) => {
    console.error('Vapi error:', error);
    showError('Call error: ' + (error.message || 'Unknown error'));
  });
}

// ===============================================================================
// AGENT LOADING
// ===============================================================================

async function loadAgents() {
  try {
    const response = await fetch('/api/clients/agents', {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${authToken}`,
        'Content-Type': 'application/json'
      }
    });

    if (!response.ok) {
      throw new Error('Failed to load agents');
    }

    agents = await response.json();
    renderAgents();
    updateClientInfo();
  } catch (error) {
    console.error('Error loading agents:', error);
    showError('Failed to load agents: ' + error.message);
  }
}

function updateClientInfo() {
  const clientInfo = document.getElementById('clientInfo');
  if (clientInfo && clientName) {
    clientInfo.textContent = `Logged in as: ${clientName} (${agents.length} agent${agents.length !== 1 ? 's' : ''})`;
  }
}

// ===============================================================================
// CALL MANAGEMENT
// ===============================================================================

async function startCall(agentId) {
  if (!vapi) {
    showError('Vapi SDK not initialized. Please refresh the page.');
    return;
  }

  if (isCallActive) {
    showError('A call is already active. Please end it first.');
    return;
  }

  const agent = agents.find(a => a.id === agentId);
  if (!agent) {
    showError('Agent not found');
    return;
  }

  try {
    console.log('Fetching agent configuration from n8n for:', agentId);

    // Get agent details from server (which includes n8n webhook)
    const serverResponse = await fetch(`/api/clients/call/start`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${authToken}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ agentId: agentId })
    });

    if (!serverResponse.ok) {
      throw new Error('Failed to get agent configuration');
    }

    const serverData = await serverResponse.json();
    const n8nWebhookUrl = serverData.n8nWebhook;

    console.log('Calling n8n webhook:', n8nWebhookUrl);

    // Call n8n webhook to get full assistant configuration
    const n8nResponse = await fetch(n8nWebhookUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        callType: 'web',
        agentId: agentId,
        clientId: clientId,
        clientName: clientName,
        timestamp: new Date().toISOString()
      })
    });

    if (!n8nResponse.ok) {
      throw new Error(`n8n webhook failed: ${n8nResponse.statusText}`);
    }

    const assistantConfig = await n8nResponse.json();

    console.log('Starting call with config from n8n');

    // Start the call with config from n8n
    await vapi.start(assistantConfig);

    console.log('Call started successfully');
  } catch (error) {
    console.error('Failed to start call:', error);
    showError('Failed to start call: ' + (error.message || 'Unknown error'));
    isCallActive = false;
  }
}

function endCall() {
  if (!vapi || !isCallActive) {
    return;
  }

  try {
    vapi.stop();
    console.log('Call ended');
    isCallActive = false;
    updateCallStatus();
  } catch (error) {
    console.error('Error ending call:', error);
    showError('Error ending call: ' + error.message);
  }
}

// ===============================================================================
// UI MANAGEMENT
// ===============================================================================

function updateCallStatus() {
  const callStatusDiv = document.getElementById('callStatus');
  if (isCallActive) {
    callStatusDiv.classList.add('active');
  } else {
    callStatusDiv.classList.remove('active');
  }
}

function addTranscriptLine(role, text) {
  const transcript = document.getElementById('callTranscript');
  const line = document.createElement('div');
  line.className = `transcript-line ${role.toLowerCase()}`;
  line.textContent = `${role}: ${text}`;
  transcript.appendChild(line);
  transcript.scrollTop = transcript.scrollHeight;
}

function clearTranscript() {
  const transcript = document.getElementById('callTranscript');
  transcript.innerHTML = '';
}

function renderAgents() {
  const container = document.getElementById('agentsContainer');

  if (agents.length === 0) {
    container.innerHTML = `
      <div class="empty-state">
        <h2>No Agents Available</h2>
        <p>No agents have been assigned to your account</p>
      </div>
    `;
    return;
  }

  container.innerHTML = agents.map(agent => `
    <div class="agent-card">
      <div class="agent-card-header">
        <h2>${escapeHtml(agent.name)}</h2>
        ${agent.sipUri ? `<p class="agent-sip-uri" style="color: var(--gray-400); font-size: 12px; margin: 5px 0 0 0; font-family: monospace;">sip:${escapeHtml(agent.sipUri)}</p>` : ''}
      </div>
      <div class="agent-card-actions">
        <button class="call-button" onclick="startCall('${agent.id}')" ${isCallActive ? 'disabled' : ''}>
          📞 Start Call
        </button>
      </div>
    </div>
  `).join('');
}

// ===============================================================================
// ERROR HANDLING
// ===============================================================================

function showError(message) {
  const errorAlert = document.getElementById('errorAlert');
  const errorMessage = document.getElementById('errorMessage');

  errorMessage.textContent = message;
  errorAlert.style.display = 'block';

  // Auto-hide after 8 seconds
  setTimeout(() => {
    hideError();
  }, 8000);
}

function hideError() {
  const errorAlert = document.getElementById('errorAlert');
  errorAlert.style.display = 'none';
}

// ===============================================================================
// UTILITIES
// ===============================================================================

function escapeHtml(text) {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}

// ===============================================================================
// INITIALIZATION
// ===============================================================================

document.addEventListener('DOMContentLoaded', () => {
  console.log('Page loaded, checking authentication...');

  // Check authentication
  if (!checkAuth()) {
    return;
  }

  console.log('Authentication OK, initializing...');

  // Initialize Vapi
  initializeVapi();

  // Load agents
  loadAgents();
});
