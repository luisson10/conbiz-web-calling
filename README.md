# Vapi Web Calling Platform

A web-based voice calling application using Vapi's Web SDK. Create and manage AI voice agents that users can call directly from their browser.

## Features

- **Agent Management**: Create, edit, and delete voice agents from an admin dashboard
- **Browser-Based Calling**: Users can start calls directly in the browser (no phone required)
- **Transient Agents**: Each call uses a dynamically configured transient agent
- **Real-Time Transcripts**: See conversation transcripts in real-time during calls
- **Multiple Voices**: Support for 11Labs voice providers with customizable voice IDs
- **Easy Deployment**: One-click deployment to Railway

## Quick Start

### Prerequisites

- Node.js 16+ and npm
- Vapi API Key (you already have: `1d137768-5f18-4916-acbc-ad4241b2524d`)

### Local Development

1. **Install dependencies**:
   ```bash
   npm install
   ```

2. **Start the server**:
   ```bash
   npm start
   ```

3. **Open in browser**:
   Navigate to `http://localhost:3000`

4. **Try it out**:
   - Click "Start Call" on any agent card
   - Allow microphone access when prompted
   - Talk to the AI agent
   - Click "End Call" to stop

## Project Structure

```
.
├── server.js                 # Express server with API endpoints
├── package.json             # Dependencies
├── .env.example             # Environment variables template
├── public/
│   ├── index.html          # Main user interface
│   ├── admin.html          # Agent management dashboard
│   ├── app.js              # Vapi SDK integration & main logic
│   └── styles.css          # Styling
├── data/
│   └── agents.json         # Agent configurations storage
└── README.md               # This file
```

## API Endpoints

All endpoints return JSON and handle agent configuration.

### Get Agents
```
GET /api/agents
```
Returns array of all agents.

### Get Single Agent
```
GET /api/agents/:id
```
Returns a specific agent by ID.

### Create Agent
```
POST /api/agents
Content-Type: application/json

{
  "name": "Support Agent",
  "description": "Customer support 24/7",
  "systemPrompt": "You are a helpful support agent...",
  "voiceId": "21m00Tcm4TlvDq8ikWAM",
  "firstMessage": "Hello! How can I help?",
  "model": "gpt-4"
}
```

### Update Agent
```
PUT /api/agents/:id
Content-Type: application/json

{
  "name": "Updated Name",
  "description": "Updated description",
  "systemPrompt": "Updated system prompt",
  "voiceId": "new_voice_id",
  "firstMessage": "Updated first message",
  "model": "gpt-4"
}
```

### Delete Agent
```
DELETE /api/agents/:id
```

## Configuration

### Agent Properties

- **name** (required): Display name of the agent
- **description**: Short description shown on the card
- **systemPrompt** (required): Instructions for the AI model
- **voiceId**: 11Labs voice ID (default: `21m00Tcm4TlvDq8ikWAM`)
- **firstMessage**: What the agent says when the call starts
- **model**: AI model to use (`gpt-4` or `gpt-3.5-turbo`)

### Voice IDs

Popular 11Labs voice IDs:
- `burt` - Deep male voice
- `jessica` - Female voice
- `george` - British male voice
- `alice` - Neutral female voice
- `ryan` - Enthusiastic male voice
- `21m00Tcm4TlvDq8ikWAM` - Default voice

Get more voice IDs at: https://elevenlabs.io/docs/voices

## Deployment to Railway

Railway is the fastest way to deploy this application. It auto-detects Node.js projects and handles everything.

### One-Click Deploy

1. **Push code to GitHub**:
   ```bash
   git init
   git add .
   git commit -m "Initial commit"
   git remote add origin https://github.com/your-username/your-repo.git
   git push -u origin main
   ```

2. **Deploy on Railway**:
   - Go to https://railway.app
   - Click "New Project"
   - Select "Deploy from GitHub"
   - Choose your repository
   - Railway automatically detects Node.js and deploys

3. **Set Environment Variables**:
   - In Railway dashboard, go to your project
   - Click on "Variables"
   - Add: `VAPI_PUBLIC_KEY=1d137768-5f18-4916-acbc-ad4241b2524d`
   - (If needed: `PORT=3000`)

4. **Done!**
   - Railway gives you a live URL
   - Share it with anyone to use your voice calling app

### Manual Railway Setup

If you prefer manual setup:

1. Create `railway.toml` in your project root:
```toml
[build]
builder = "nixpacks"

[deploy]
startCommand = "npm start"
restartPolicyMaxRetries = 3
```

2. Push to Git and connect to Railway via their dashboard

## Troubleshooting

### "Vapi SDK not initialized"
- Check that your public API key is correct
- Ensure Vapi SDK script loaded properly

### "Failed to start call"
- Allow microphone access when browser prompts
- Check browser console for error details
- Verify agent configuration is valid

### Agents not loading
- Check server is running: `npm start`
- Verify `data/agents.json` file exists
- Check browser console for API errors

### No audio during call
- Check microphone permissions in browser settings
- Try different voice ID in agent config
- Test with Chrome/Firefox (best compatibility)

## Extending the Application

### Add Webhook Support
If you want to fetch agent configs from your webhook URL:

Modify `app.js` `startCall()` function to use:
```javascript
await vapi.start({
  serverUrl: 'https://your-webhook-url.com/agent-config',
  metadata: { agentId: agentId }
});
```

### Add Call Analytics
Hook into Vapi events to track:
- Call duration
- Number of conversations
- Agent performance

### Add Authentication
Wrap API endpoints with auth middleware:
```javascript
app.use(authMiddleware);
```

## More Information

- **Vapi Docs**: https://docs.vapi.ai
- **Web SDK**: https://docs.vapi.ai/sdk/web
- **11Labs Voices**: https://elevenlabs.io
- **Railway Docs**: https://docs.railway.app

## Support

For issues with:
- **Vapi**: Check https://vapi.ai/community
- **Railway**: Check https://railway.app/support
- **This code**: Review the files and console logs

## License

MIT - Free to use and modify
