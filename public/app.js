import Vapi from '@vapi-ai/web';

// Configuration
const VAPI_PUBLIC_KEY = '1d137768-5f18-4916-acbc-ad4241b2524d';

// Global state
let vapi = null;
let currentCall = null;
let agents = [];
let isCallActive = false;

// Initialize Vapi SDK
function initializeVapi() {
  try {
    vapi = new Vapi(VAPI_PUBLIC_KEY);
    setupVapiEventListeners();
    console.log('Vapi SDK initialized successfully');
  } catch (error) {
    console.error('Failed to initialize Vapi:', error);
    alert('Failed to initialize Vapi. Please check your API key.');
  }
}

// Setup Vapi Event Listeners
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

    if (message.type === 'function-call') {
      console.log('Function call:', message.functionCall);
    }
  });

  vapi.on('error', (error) => {
    console.error('Vapi error:', error);
    alert('Call error: ' + (error.message || 'Unknown error'));
  });

  vapi.on('call-interrupted', () => {
    console.log('Call interrupted');
  });
}

// Start Call
async function startCall(agentId) {
  if (!vapi) {
    alert('Vapi SDK not initialized');
    return;
  }

  if (isCallActive) {
    alert('A call is already active. Please end it first.');
    return;
  }

  const agent = agents.find(a => a.id === agentId);
  if (!agent) {
    alert('Agent not found');
    return;
  }

  try {
    // Build transient assistant configuration
    const assistantConfig = {
      model: {
        provider: 'openai',
        model: agent.model || 'gpt-4',
        messages: [
          {
            role: 'system',
            content: agent.systemPrompt
          }
        ]
      },
      voice: {
        provider: '11labs',
        voiceId: agent.voiceId || '21m00Tcm4TlvDq8ikWAM'
      },
      firstMessage: agent.firstMessage || 'Hello! How can I help you?',
      variableValues: {
        agentName: agent.name
      },
      transcriber: {
        provider: 'deepgram',
        model: 'nova-2'
      }
    };

    console.log('Starting call with agent:', agent.name);
    console.log('Assistant config:', assistantConfig);

    // Start the call with transient agent configuration
    await vapi.start(assistantConfig);

    console.log('Call started successfully');
  } catch (error) {
    console.error('Failed to start call:', error);
    alert('Failed to start call: ' + (error.message || 'Unknown error'));
    isCallActive = false;
  }
}

// End Call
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
  }
}

// Update Call Status Display
function updateCallStatus() {
  const callStatusDiv = document.getElementById('callStatus');
  if (isCallActive) {
    callStatusDiv.classList.add('active');
  } else {
    callStatusDiv.classList.remove('active');
  }
}

// Add Transcript Line
function addTranscriptLine(role, text) {
  const transcript = document.getElementById('callTranscript');
  const line = document.createElement('div');
  line.className = `transcript-line ${role.toLowerCase()}`;
  line.textContent = `${role}: ${text}`;
  transcript.appendChild(line);
  transcript.scrollTop = transcript.scrollHeight;
}

// Clear Transcript
function clearTranscript() {
  const transcript = document.getElementById('callTranscript');
  transcript.innerHTML = '';
}

// Load Agents
async function loadAgents() {
  try {
    const response = await fetch('/api/agents');
    if (!response.ok) {
      throw new Error('Failed to load agents');
    }
    agents = await response.json();
    renderAgents();
  } catch (error) {
    console.error('Error loading agents:', error);
    document.getElementById('agentsContainer').innerHTML = `
      <div class="empty-state">
        <h2>Error Loading Agents</h2>
        <p>${error.message}</p>
      </div>
    `;
  }
}

// Render Agents
function renderAgents() {
  const container = document.getElementById('agentsContainer');

  if (agents.length === 0) {
    container.innerHTML = `
      <div class="empty-state">
        <h2>No Agents Available</h2>
        <p>Add your first agent to get started</p>
      </div>
    `;
    return;
  }

  container.innerHTML = agents.map(agent => `
    <div class="agent-card">
      <div class="agent-card-header">
        <h2>${escapeHtml(agent.name)}</h2>
        <p class="agent-card-description">${escapeHtml(agent.description || 'No description')}</p>
      </div>
      <div class="agent-card-actions">
        <button class="call-button" onclick="startCall('${agent.id}')" ${isCallActive ? 'disabled' : ''}>
          📞 Start Call
        </button>
        <button class="edit-button" onclick="openEditAgentModal('${agent.id}')">
          ✏️ Edit
        </button>
        <button class="delete-button" onclick="deleteAgent('${agent.id}')">
          🗑️ Delete
        </button>
      </div>
    </div>
  `).join('');
}

// Modal Functions
function openAddAgentModal() {
  document.getElementById('addAgentModal').classList.add('open');
}

function closeAddAgentModal() {
  document.getElementById('addAgentModal').classList.remove('open');
  document.getElementById('addAgentModal').querySelector('form').reset();
}

function openEditAgentModal(agentId) {
  const agent = agents.find(a => a.id === agentId);
  if (!agent) return;

  document.getElementById('editAgentId').value = agent.id;
  document.getElementById('editAgentName').value = agent.name;
  document.getElementById('editAgentDescription').value = agent.description || '';
  document.getElementById('editAgentSystemPrompt').value = agent.systemPrompt;
  document.getElementById('editAgentFirstMessage').value = agent.firstMessage || '';
  document.getElementById('editAgentVoiceId').value = agent.voiceId || '';

  document.getElementById('editAgentModal').classList.add('open');
}

function closeEditAgentModal() {
  document.getElementById('editAgentModal').classList.remove('open');
  document.getElementById('editAgentModal').querySelector('form').reset();
}

// Save New Agent
async function saveNewAgent(event) {
  event.preventDefault();

  const formData = new FormData(event.target);
  const newAgent = {
    name: formData.get('name'),
    description: formData.get('description') || '',
    systemPrompt: formData.get('systemPrompt'),
    firstMessage: formData.get('firstMessage') || 'Hello! How can I help you?',
    voiceId: formData.get('voiceId') || '21m00Tcm4TlvDq8ikWAM',
    model: 'gpt-4'
  };

  try {
    const response = await fetch('/api/agents', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(newAgent)
    });

    if (!response.ok) {
      throw new Error('Failed to create agent');
    }

    await loadAgents();
    closeAddAgentModal();
    alert('Agent created successfully!');
  } catch (error) {
    console.error('Error creating agent:', error);
    alert('Failed to create agent: ' + error.message);
  }
}

// Save Edited Agent
async function saveEditedAgent(event) {
  event.preventDefault();

  const formData = new FormData(event.target);
  const agentId = formData.get('id');
  const updatedAgent = {
    name: formData.get('name'),
    description: formData.get('description') || '',
    systemPrompt: formData.get('systemPrompt'),
    firstMessage: formData.get('firstMessage') || 'Hello! How can I help you?',
    voiceId: formData.get('voiceId') || '21m00Tcm4TlvDq8ikWAM'
  };

  try {
    const response = await fetch(`/api/agents/${agentId}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(updatedAgent)
    });

    if (!response.ok) {
      throw new Error('Failed to update agent');
    }

    await loadAgents();
    closeEditAgentModal();
    alert('Agent updated successfully!');
  } catch (error) {
    console.error('Error updating agent:', error);
    alert('Failed to update agent: ' + error.message);
  }
}

// Delete Agent
async function deleteAgent(agentId) {
  if (!confirm('Are you sure you want to delete this agent?')) {
    return;
  }

  try {
    const response = await fetch(`/api/agents/${agentId}`, {
      method: 'DELETE'
    });

    if (!response.ok) {
      throw new Error('Failed to delete agent');
    }

    await loadAgents();
    alert('Agent deleted successfully!');
  } catch (error) {
    console.error('Error deleting agent:', error);
    alert('Failed to delete agent: ' + error.message);
  }
}

// Utility: Escape HTML
function escapeHtml(text) {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}

// Initialize on page load
document.addEventListener('DOMContentLoaded', () => {
  initializeVapi();
  loadAgents();
});
