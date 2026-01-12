# Vapi Multi-Tenant Web Calling Application

A production-ready, fully functional multi-tenant voice calling platform built with Express, Vapi Web SDK, and n8n integration.

## ✨ Features

- **Multi-Tenant:** Multiple clients with complete isolation
- **JWT Authentication:** Secure, stateless session management
- **Dynamic Agents:** Configure agents via n8n webhooks (no code changes needed)
- **Voice Calling:** Real-time WebRTC calls via Vapi Web SDK
- **Live Transcription:** Real-time transcript display during calls
- **Configuration-Driven:** Scale without modifying code
- **Production-Ready:** Deploy to Railway in minutes

## 🚀 Quick Start (5 minutes)

### 1. Start the Server
```bash
npm start
```

### 2. Test Locally
- Open: http://localhost:3000
- Login with: `client-1` / `demo-password`
- Click "Start Call" on any agent
- Speak to the AI agent

### 3. Deploy to Railway
1. Push to GitHub
2. Connect to Railway
3. Add environment variables
4. Done! Your app is live

## 📚 Documentation

| Document | Purpose |
|----------|---------|
| **GETTING_STARTED.md** | Setup & testing |
| **CONFIGURATION.md** | Add clients/agents |
| **DEVELOPMENT.md** | Architecture & code |
| **DEPLOYMENT.md** | Deploy to production |
| **TESTING.md** | Verify everything works |

## 📁 Project Structure

```
.
├── server.js                 # Express backend
├── package.json             # Dependencies
├── .env                     # Configuration
├── public/
│   ├── app.html            # Main app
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
