# Multi-Tenant Setup Guide with n8n Integration

## Overview

Your Vapi Web Calling platform now supports **multiple clients**, each with their own set of agents, all orchestrated through **n8n webhooks** for dynamic agent configuration.

### Architecture

```
┌─────────────────────────────────────────────────────────────────────┐
│                         User's Browser                               │
├─────────────────────────────────────────────────────────────────────┤
│ 1. Visit login.html                                                  │
│ 2. Enter Client ID + Password                                        │
│ 3. Authenticate via /api/auth/login (JWT token issued)              │
│ 4. Load assigned agents from /api/clients/agents                    │
│ 5. Click agent → Call n8n webhook for dynamic config                │
│ 6. n8n returns Vapi assistant config → vapi.start()                 │
└─────────────────────────────────────────────────────────────────────┘
         ↓                              ↓
    Your Server                    Your n8n Instance
    (Express.js)                   (Webhook Handler)
    - Parse .env config            - Route by callType
    - Issue JWT tokens             - Generate assistant config
    - Isolate client agents        - Add call context/variables
    - Proxy agent requests         - Return dynamic config
```

## Quick Start

### 1. Configure Your Clients and Agents (.env)

**File**: `.env` (already created with example)

```env
# ===============================================================================
# CLIENT CONFIGURATION
# ===============================================================================
CLIENT_1_NAME=Your Company Name
CLIENT_1_PASSWORD=your-secure-password
CLIENT_1_AGENTS=agent-support,agent-sales,agent-scheduling

CLIENT_2_NAME=Another Company
CLIENT_2_PASSWORD=another-secure-password
CLIENT_2_AGENTS=agent-support,agent-custom

# ===============================================================================
# AGENT DEFINITIONS
# ===============================================================================
AGENT_SUPPORT_NAME=Support Agent
AGENT_SUPPORT_SIP_URI=sip:support@sip.vapi.ai
AGENT_SUPPORT_N8N_WEBHOOK=https://your-n8n.com/webhook/support-agent

AGENT_SALES_NAME=Sales Agent
AGENT_SALES_SIP_URI=sip:sales@sip.vapi.ai
AGENT_SALES_N8N_WEBHOOK=https://your-n8n.com/webhook/sales-agent

AGENT_SCHEDULING_NAME=Scheduling Agent
AGENT_SCHEDULING_SIP_URI=sip:scheduling@sip.vapi.ai
AGENT_SCHEDULING_N8N_WEBHOOK=https://your-n8n.com/webhook/scheduling-agent

AGENT_CUSTOM_NAME=Custom Agent
AGENT_CUSTOM_SIP_URI=sip:custom@sip.vapi.ai
AGENT_CUSTOM_N8N_WEBHOOK=https://your-n8n.com/webhook/custom-agent
```

### 2. Start the Server

```bash
npm start
```

**Expected output:**
```
✓ Loaded 2 clients
✓ Loaded 4 agents

======================================================================
  🚀 Vapi Multi-Tenant Web Calling Server
======================================================================
  Server running on port 3000
  Login: http://localhost:3000/login.html
  App: http://localhost:3000/app.html
======================================================================
```

### 3. Login and Test

1. **Open browser**: http://localhost:3000
2. **You'll see the login page**
3. **Demo credentials** (from .env):
   - Client ID: `client-1`
   - Password: `demo-password`
4. **Click "Sign In"**
5. **You'll see agent cards** for agents assigned to that client
6. **Click "Start Call"** to begin a voice call

### 4. What Happens Behind the Scenes

When you click "Start Call":

```
User clicks "Start Call"
    ↓
Frontend calls POST /api/clients/call/start
    ↓
Backend validates: client ID, token, agent access
    ↓
Backend returns: n8n webhook URL for that agent
    ↓
Frontend calls n8n webhook with:
{
  "callType": "web",
  "agentId": "agent-support",
  "clientId": "client-1",
  "clientName": "Your Company",
  "timestamp": "2025-10-31T..."
}
    ↓
n8n returns Vapi assistant config:
{
  "model": { "provider": "openai", "model": "gpt-4", ... },
  "voice": { "provider": "11labs", "voiceId": "..." },
  "firstMessage": "Hello! How can I help?",
  ...
}
    ↓
Frontend calls vapi.start(config)
    ↓
🎙️ Call begins!
```

## Configuration Guide

### Understanding the .env Format

#### Clients

Each client needs THREE variables:

```env
CLIENT_X_NAME=Display Name (shown after login)
CLIENT_X_PASSWORD=Secret password to access
CLIENT_X_AGENTS=comma-separated agent IDs they can use
```

Example:
```env
CLIENT_1_NAME=Acme Corporation
CLIENT_1_PASSWORD=acme-secure-pass-123
CLIENT_1_AGENTS=agent-support,agent-sales

CLIENT_2_NAME=TechStartup Inc
CLIENT_2_PASSWORD=tech-secret-456
CLIENT_2_AGENTS=agent-support,agent-scheduling,agent-custom
```

**Notes:**
- Client IDs are auto-generated as `client-1`, `client-2`, etc.
- Passwords are plaintext in .env (use proper secrets in production!)
- Agents are comma-separated, no spaces between

#### Agents

Each agent needs THREE variables:

```env
AGENT_ID_NAME=Display name of the agent
AGENT_ID_SIP_URI=Your SIP URI (optional, used for reference)
AGENT_ID_N8N_WEBHOOK=HTTPS URL to your n8n webhook
```

Example:
```env
AGENT_SUPPORT_NAME=Customer Support Agent
AGENT_SUPPORT_SIP_URI=sip:support@sip.vapi.ai
AGENT_SUPPORT_N8N_WEBHOOK=https://your-n8n-instance.com/webhook/customer-support

AGENT_CUSTOM_1_NAME=Custom Outbound Agent
AGENT_CUSTOM_1_SIP_URI=sip:custom1@sip.vapi.ai
AGENT_CUSTOM_1_N8N_WEBHOOK=https://your-n8n-instance.com/webhook/custom-outbound
```

**Notes:**
- Agent IDs are alphanumeric (support, sales, scheduling, custom-1, custom-2, etc.)
- Display name is what users see
- SIP URI is stored and displayed (without the @sip.vapi.ai suffix)
- n8n webhook must be HTTPS (required!)
- Agent IDs used in AGENTS list must match the agent definitions

### Scaling: Adding More Clients

Just add more variables:

```env
# Existing clients...

CLIENT_3_NAME=Client Three
CLIENT_3_PASSWORD=pass-for-client-3
CLIENT_3_AGENTS=agent-support,agent-custom-1

CLIENT_4_NAME=Client Four
CLIENT_4_PASSWORD=pass-for-client-4
CLIENT_4_AGENTS=agent-sales,agent-scheduling
```

**No code changes needed!** Just restart the server.

### Scaling: Adding More Agents

```env
# Existing agents...

AGENT_CUSTOM_2_NAME=Another Custom Agent
AGENT_CUSTOM_2_SIP_URI=sip:custom2@sip.vapi.ai
AGENT_CUSTOM_2_N8N_WEBHOOK=https://your-n8n.com/webhook/custom-2

# Then assign to clients:
CLIENT_1_AGENTS=agent-support,agent-sales,agent-custom-2
```

**No code changes needed!** Just restart the server.

## n8n Webhook Integration

Your n8n webhook receives this payload when a user clicks "Start Call":

```json
{
  "callType": "web",
  "agentId": "agent-support",
  "clientId": "client-1",
  "clientName": "Your Company Name",
  "timestamp": "2025-10-31T18:30:00.000Z"
}
```

Your n8n workflow should:

1. **Receive** the webhook request
2. **Lookup** the agent configuration
3. **Fetch** any dynamic data (client context, variables, etc.)
4. **Build** the Vapi assistant configuration
5. **Return** the complete config as JSON

### Example n8n Response

Your webhook must return a Vapi-compatible assistant configuration:

```json
{
  "model": {
    "provider": "openai",
    "model": "gpt-4",
    "temperature": 0.7,
    "messages": [
      {
        "role": "system",
        "content": "You are a helpful customer support agent..."
      }
    ]
  },
  "voice": {
    "provider": "11labs",
    "voiceId": "21m00Tcm4TlvDq8ikWAM"
  },
  "firstMessage": "Hello! Thanks for contacting support. How can I help you today?",
  "transcriber": {
    "provider": "deepgram",
    "model": "nova-2"
  }
}
```

**Key Points:**
- Must return valid Vapi assistant configuration
- Can customize per client using the clientId
- Can customize per call using agentId
- System prompt should reference the client/agent context
- firstMessage can be personalized with customer data
- variableValues can be included for templating

## API Reference

### Authentication

#### Login
```
POST /api/auth/login

Body:
{
  "clientId": "client-1",
  "password": "demo-password"
}

Response (200):
{
  "token": "eyJhbGc...",
  "clientId": "client-1",
  "clientName": "Demo Client",
  "agents": [
    { "id": "agent-support", "name": "Support Agent", ... },
    ...
  ]
}

Response (401):
{ "error": "Invalid client ID" }
{ "error": "Invalid password" }
```

### Agent Management

#### Get Agents for Authenticated Client
```
GET /api/clients/agents

Headers:
Authorization: Bearer <token>

Response (200):
[
  {
    "id": "agent-support",
    "name": "Support Agent",
    "sipUri": "support",
    "n8nWebhook": "https://..."
  },
  ...
]
```

#### Get Single Agent
```
GET /api/clients/agents/agent-support

Headers:
Authorization: Bearer <token>

Response (200):
{
  "id": "agent-support",
  "name": "Support Agent",
  "sipUri": "support",
  "n8nWebhook": "https://..."
}

Response (403):
{ "error": "Access denied to this agent" }
```

#### Start Call (Get n8n Webhook)
```
POST /api/clients/call/start

Headers:
Authorization: Bearer <token>

Body:
{ "agentId": "agent-support" }

Response (200):
{
  "agentId": "agent-support",
  "agentName": "Support Agent",
  "n8nWebhook": "https://your-n8n.com/webhook/support",
  "clientId": "client-1",
  "clientName": "Demo Client"
}
```

## Frontend Flow

### Login Page (`/login.html`)

- Shows login form
- Collects: Client ID, Password
- Calls: `POST /api/auth/login`
- Stores: Token, ClientID, ClientName in localStorage
- Redirects to: `/app.html`

### App Page (`/app.html`)

- Loads authenticated user's agents
- Displays as clickable cards
- On click: Calls n8n webhook → starts Vapi call
- Shows errors in top-right alert
- Real-time transcripts during call
- End Call button to disconnect

## Error Handling

### Login Errors
- **"Invalid client ID"** → Client doesn't exist in .env
- **"Invalid password"** → Password doesn't match
- **"Connection failed"** → Server unreachable

### Call Errors
- **"Failed to load agents"** → API connection issue
- **"Failed to start call"** → n8n webhook error
- **"Access denied to this agent"** → Client not authorized
- **"Call error: ..."** → Vapi SDK error

All errors are displayed in a prominent red alert box at the top-right of the page.

## Testing Locally

### Terminal 1: Start Server
```bash
cd "c:\Users\luiss\Desktop\Conbiz web calling"
npm start
```

### Terminal 2 (Optional): Test Login API
```bash
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"clientId":"client-1","password":"demo-password"}'
```

### Browser: Test Frontend
1. Open http://localhost:3000
2. Login with demo credentials
3. See demo agents
4. Click "Start Call" (will fail because n8n webhook URLs are placeholder)

## Troubleshooting

### "Loaded 0 clients" / "Loaded 0 agents"

**Problem**: .env file not read properly

**Solution**:
1. Make sure `.env` file exists in project root
2. Check file is properly formatted
3. Restart server: `npm start`
4. Look for environment variable errors

### Login fails with "Invalid client ID"

**Problem**: Client not configured in .env

**Solution**:
1. Check `.env` has `CLIENT_1_NAME`, `CLIENT_1_PASSWORD`, `CLIENT_1_AGENTS`
2. Client ID in login form must be exactly `client-1`, `client-2`, etc.
3. Restart server after editing .env

### Call fails with "Failed to start call"

**Problem**: n8n webhook error or unreachable

**Solution**:
1. Check n8n webhook URL in .env is correct
2. Check webhook URL is HTTPS (not HTTP)
3. Test webhook manually:
   ```bash
   curl -X POST https://your-n8n.com/webhook/support \
     -H "Content-Type: application/json" \
     -d '{"callType":"web","agentId":"agent-support","clientId":"client-1"}'
   ```
4. Check n8n workflow runs without errors
5. Verify response is valid Vapi config (see examples above)

### "Access denied to this agent"

**Problem**: Client trying to access agent not assigned to them

**Solution**:
1. Check CLIENT_X_AGENTS in .env includes the agent ID
2. Agent ID must match exactly (case-sensitive)
3. Restart server after editing .env

## Production Deployment

### Railway Setup

1. **Create `.env` file** with your configuration
   ```bash
   # Copy .env.example to create your config
   cp .env.example .env
   # Edit .env with your clients and agents
   ```

2. **Push to GitHub**
   ```bash
   git add .
   git commit -m "Configure clients and agents"
   git push
   ```

3. **In Railway Dashboard**:
   - Go to "Variables"
   - Add all variables from your `.env` file:
     - `CLIENT_1_NAME=...`
     - `CLIENT_1_PASSWORD=...`
     - `CLIENT_1_AGENTS=...`
     - `AGENT_SUPPORT_NAME=...`
     - `AGENT_SUPPORT_SIP_URI=...`
     - `AGENT_SUPPORT_N8N_WEBHOOK=...`
     - (Add all agents and clients)

4. **Railway auto-deploys** with your configuration

### Security Considerations

- **Passwords**: Use strong, unique passwords (generate with password manager)
- **n8n webhook URLs**: Should be HTTPS with authentication token (in webhook URL)
- **JWT secret**: Change `JWT_SECRET` in production to a random string
- **Environment variables**: Use Railway's secrets feature, not committed to Git

## FAQ

**Q: Can I use the same agent for multiple clients?**
A: Yes! Just add the agent ID to multiple CLIENT_X_AGENTS lists.

**Q: Can I change agents without restarting?**
A: No, .env changes require server restart to reload.

**Q: What if a client's password is compromised?**
A: Edit `.env`, change the password, restart server.

**Q: Can I have dynamic agent lists?**
A: Currently no, agents are defined in .env. Future version could support API-driven agent management.

**Q: How do I pass customer data to n8n?**
A: Add to the POST body when calling n8n from the frontend (currently sends callType, agentId, clientId, clientName).

**Q: Can agents be shared across clients?**
A: Yes, same agent can be assigned to multiple clients.

**Q: How many clients/agents can I have?**
A: Unlimited! Just keep adding to .env (no code changes needed).

## Next Steps

1. **Update your n8n webhooks** with the expected request format (see above)
2. **Configure your clients** in `.env`
3. **Test locally** with demo credentials
4. **Deploy to Railway** (see DEPLOYMENT.md)
5. **Share client login URLs** with customers
6. **Monitor usage** via server logs and Call Status panel

---

**Example n8n Integration Pattern:**

```
Webhook Trigger Node:
  - Path: support-agent
  - Method: POST

JavaScript Function Node:
  - Get agentId, clientId from input
  - Lookup client info from database (optional)
  - Build system prompt with client context
  - Return Vapi configuration

Response Node:
  - Return JSON from function
  - Status: 200
```

See your n8n documentation for detailed webhook setup.
