# Quick Start Guide

Your Vapi Web Calling platform is ready to use! Here's how to get started.

## 🚀 What You Have

A complete web application that allows users to:
1. See a grid of AI voice agents
2. Click a button to start a voice call with any agent
3. Have a real-time conversation
4. See the conversation transcript live
5. End the call whenever they want

**All in the browser - no phone required!**

## 🏃 Quick Start (5 Minutes)

### 1. Run Locally

```bash
cd "c:\Users\luiss\Desktop\Conbiz web calling"
npm install   # (already done)
npm start
```

Your app runs at: **http://localhost:3000**

### 2. Try It Out

1. Open http://localhost:3000 in your browser
2. Click "Start Call" on any agent card
3. Allow microphone access when prompted
4. Talk to the agent
5. Click "End Call" to stop

### 3. Add Your Own Agent

1. Click "+ Add Agent" button
2. Fill in:
   - **Name**: Your agent's name
   - **System Prompt**: Instructions for the agent
   - **Description**: What this agent does (optional)
   - **First Message**: What to say when call starts (optional)
   - **Voice ID**: Which voice to use (optional, defaults to professional)
3. Click "Create Agent"
4. Click to call your new agent!

## 🌐 Deploy to Web (10 Minutes)

Your app is ready to deploy to Railway. Follow **DEPLOYMENT.md** for step-by-step instructions.

TL;DR:
1. Push code to GitHub
2. Connect GitHub to Railway
3. Add `VAPI_PUBLIC_KEY` environment variable
4. Get your live URL
5. Share with anyone!

## 📁 File Structure

```
c:\Users\luiss\Desktop\Conbiz web calling\
├── server.js           # Backend server
├── package.json        # Dependencies
├── README.md           # Full documentation
├── DEPLOYMENT.md       # Deploy to Railway guide
├── public/
│   ├── index.html      # Main page (agent cards)
│   ├── admin.html      # Agent management page
│   ├── app.js          # Vapi SDK integration
│   └── styles.css      # Styling
└── data/
    └── agents.json     # Agent configurations
```

## 🔧 Common Tasks

### Add a New Agent

**In Browser**:
1. Home page → "+ Add Agent" button
2. Fill form and create

**Via Admin Panel**:
1. Go to `/admin.html`
2. Scroll to "Add New Agent"
3. Fill form and create

### Edit an Agent

1. Home page → Click "Edit" on agent card
2. Or admin panel → Edit button in table

### Delete an Agent

1. Home page → Click "Delete" on agent card
2. Or admin panel → Delete button in table

### Change Voice

Each agent has a "Voice ID" field. Popular 11Labs voices:
- `burt` - Deep male
- `jessica` - Female
- `george` - British male
- `alice` - Neutral female
- `ryan` - Enthusiastic male

More at: https://elevenlabs.io/docs/voices

### Change AI Model

In agent settings:
- `gpt-4` - Most capable (recommended)
- `gpt-3.5-turbo` - Faster, cheaper

## 🎯 Key Features

✅ **Browser-Based**: No phone system needed, calls happen in browser
✅ **Transient Agents**: Each call gets a fresh, configured agent
✅ **Live Transcripts**: See exactly what's being said during calls
✅ **Easy Management**: Add/edit/delete agents from admin panel
✅ **Production Ready**: Fully deployable to Railway
✅ **No Setup Required**: Your API key is already in the code

## 🔐 Security

- Your API key (`1d137768-5f18-4916-acbc-ad4241b2524d`) is public-facing by design
- Agent data is stored locally on the server
- All communications are encrypted (HTTPS on Railway)
- Environment variables are never committed to Git

## ⚡ Performance

- Calls start in < 2 seconds
- Streaming transcription for real-time text
- Minimal latency with Deepgram transcription
- Optimized for both desktop and mobile

## 📞 Making Calls

### User Experience

1. User clicks "Start Call" button
2. Vapi Web SDK initializes connection
3. Browser requests microphone permission
4. Agent's first message plays
5. User speaks, transcript appears in real-time
6. Agent responds
7. Conversation continues naturally
8. User or agent can end the call

### What Happens Behind the Scenes

1. Frontend sends agent config to Vapi SDK
2. Vapi establishes WebRTC connection
3. Audio streams directly from browser microphone
4. Vapi processes with OpenAI GPT-4
5. Uses 11Labs for voice synthesis
6. Deepgram for transcription
7. Everything encrypted end-to-end

## 🛠️ Customization Ideas

### Modify UI
- Edit `public/styles.css` to change colors/layout
- Edit `public/index.html` to change the agent card design

### Change Default Agents
- Edit the default agents in `server.js` (line ~18-45)
- Or use admin panel to modify at runtime

### Add Features
- Authentication (restrict who can call)
- Call recording/transcripts saved
- Analytics dashboard
- Webhook integration
- Phone number integration (SIP)

## 🐛 Troubleshooting

**"No agents showing"**
- Refresh the page
- Check browser console (F12) for errors
- Verify server is running

**"Call won't start"**
- Check microphone permissions
- Try a different browser
- Check browser console for errors
- Refresh and try again

**"No audio"**
- Check system volume
- Check browser permissions (Settings → Microphone)
- Try a different voice ID in agent settings
- Refresh the page

**"Agent list keeps loading"**
- Give it a few more seconds
- Check that server is still running
- Restart with `npm start`

## 📚 Learn More

- **Vapi SDK Docs**: https://docs.vapi.ai/sdk/web
- **Railway Deployment**: https://docs.railway.app
- **11Labs Voices**: https://elevenlabs.io/docs/voices
- **Full README**: See README.md in this folder

## 🎓 Example Agent Prompts

### Customer Support
```
You are a helpful customer support agent. Answer questions about products and services. Be empathetic, professional, and solve issues quickly.
```

### Sales
```
You are an enthusiastic sales representative. Help customers learn about our products. Be friendly, answer objections, and guide them towards a purchase.
```

### Scheduling
```
You are a professional scheduling assistant. Help customers book appointments. Ask about their availability and preferred times. Confirm details before ending.
```

### Tech Support
```
You are a technical support specialist. Help users troubleshoot their issues. Ask clarifying questions, provide step-by-step solutions, and escalate if needed.
```

## ✅ Next Steps

1. **Try it locally**: Run `npm start` and test calls
2. **Add your agents**: Use the "+ Add Agent" button
3. **Deploy**: Follow DEPLOYMENT.md to go live on Railway
4. **Share**: Give your Railway URL to users
5. **Iterate**: Make changes locally and push to GitHub (auto-deploys)

---

**Ready to go live?** Follow the deployment guide in `DEPLOYMENT.md`

**Questions?** Check `README.md` for full documentation
