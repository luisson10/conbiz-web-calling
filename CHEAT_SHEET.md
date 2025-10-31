# Cheat Sheet - Vapi Web Calling Platform

## 🚀 Get Started

```bash
cd "c:\Users\luiss\Desktop\Conbiz web calling"
npm start
# Open http://localhost:3000
```

## 🔗 URLs

| URL | Purpose |
|-----|---------|
| `http://localhost:3000` | Main app (user interface) |
| `http://localhost:3000/admin.html` | Admin dashboard |
| `http://localhost:3000/api/agents` | Get all agents (JSON) |

## 📝 Create Agent (Quick)

### Via Web UI
1. Home → "+ Add Agent"
2. Fill form
3. Click "Create Agent"

### Via Admin Dashboard
1. Go to `/admin.html`
2. Scroll to "Add New Agent"
3. Fill form
4. Click "Create Agent"

### Via cURL
```bash
curl -X POST http://localhost:3000/api/agents \
  -H "Content-Type: application/json" \
  -d '{
    "name": "My Agent",
    "description": "Does something cool",
    "systemPrompt": "You are helpful and kind",
    "voiceId": "burt",
    "firstMessage": "Hello!",
    "model": "gpt-4"
  }'
```

## 🎤 Popular Voices

| Voice | ID | Type |
|-------|----|----|
| Burt | `burt` | Deep male |
| Jessica | `jessica` | Female |
| George | `george` | British male |
| Alice | `alice` | Neutral female |
| Ryan | `ryan` | Enthusiastic male |

Get more: https://elevenlabs.io/docs/voices

## 🤖 AI Models

```
gpt-4           = Most capable, recommended
gpt-3.5-turbo   = Faster, cheaper
```

## 📋 File Locations

```
server.js           Main backend code
public/index.html   User interface
public/admin.html   Admin dashboard
public/app.js       Vapi SDK integration
public/styles.css   Styling
data/agents.json    Agent storage
```

## 🔑 Configuration

**API Key**: `1d137768-5f18-4916-acbc-ad4241b2524d`

Set in Railway Variables:
- Key: `VAPI_PUBLIC_KEY`
- Value: `1d137768-5f18-4916-acbc-ad4241b2524d`

## 🚀 Deploy to Railway

1. Push code to GitHub
2. Go to https://railway.app
3. Click "New Project"
4. Select "Deploy from GitHub"
5. Choose your repo
6. Add environment variable
7. Done!

**Full guide**: See DEPLOYMENT.md

## 🐛 Quick Troubleshooting

| Issue | Solution |
|-------|----------|
| Agents not loading | Refresh page, check console (F12) |
| Call won't start | Check microphone permissions |
| No audio | Check system volume, browser permissions |
| Build failed | Verify `package.json` is in root |

## 📝 Example System Prompts

### Support Agent
```
You are a professional customer support agent.
Answer questions clearly, be empathetic, and
provide solutions to customer problems.
```

### Sales Agent
```
You are an enthusiastic sales representative.
Help customers learn about our amazing products.
Be friendly and guide them toward a purchase.
```

### Scheduling Agent
```
You are a professional scheduling assistant.
Help customers find available times and book
appointments. Confirm all details before ending.
```

## 🔄 API Endpoints

```
GET    /api/agents                 # List all agents
GET    /api/agents/:id             # Get one agent
POST   /api/agents                 # Create agent
PUT    /api/agents/:id             # Update agent
DELETE /api/agents/:id             # Delete agent
```

## 💾 Agent JSON Structure

```json
{
  "id": "agent-1",
  "name": "Agent Name",
  "description": "What it does",
  "systemPrompt": "Instructions...",
  "voiceId": "burt",
  "firstMessage": "Hello!",
  "model": "gpt-4"
}
```

## ⚙️ System Prompts - Best Practices

✅ **Good**:
- Clear role ("You are a support agent")
- Specific behavior ("Be concise, friendly")
- Constraints ("Keep responses under 100 words")
- Context ("You help with billing questions")

❌ **Bad**:
- Too vague ("Be helpful")
- Contradictory instructions
- Too long (confuses the model)
- No clear role

## 🎨 Customization Quick Tips

### Change Colors
Edit `public/styles.css`:
```css
--primary: #6366f1;      /* Main color */
--secondary: #ec4899;    /* Accent color */
--danger: #ef4444;       /* Delete button */
```

### Change Agent Card Layout
Edit `public/index.html`:
```html
<div class="agent-card">
  <!-- Your custom HTML -->
</div>
```

### Add New Route
Edit `server.js`:
```javascript
app.get('/new-route', (req, res) => {
  res.json({ message: 'Hello' });
});
```

## 📊 Monitoring

### View Server Logs
Terminal shows logs when running `npm start`

### Check Browser Console
- Press `F12` on any page
- Click "Console" tab
- See all JavaScript errors

### Test API
```bash
# Get all agents
curl http://localhost:3000/api/agents

# Get one agent
curl http://localhost:3000/api/agents/agent-1

# Create agent (example)
curl -X POST http://localhost:3000/api/agents \
  -H "Content-Type: application/json" \
  -d '{"name":"Test","systemPrompt":"Help"}'
```

## 🔐 Security Checklist

- ✅ API key is public (by design)
- ✅ .env file is in .gitignore (not committed)
- ✅ No private keys in code
- ✅ HTTPS enabled on Railway
- ✅ Microphone access controlled by browser

## 📱 Responsive Design

Works on:
- Desktop browsers
- Tablets
- Mobile phones
- Any screen size

## ⚡ Performance Tips

1. **Reduce system prompt length** → faster responses
2. **Use gpt-3.5-turbo** → faster (but less capable)
3. **Limit concurrent calls** → lower server load
4. **Cache static files** → faster page loads

## 🤔 FAQ

**Q: Can users call from phone?**
A: No, web SDK calls only. Phone would need separate SIP setup.

**Q: How many concurrent calls?**
A: ~100 free tier, more with paid Railway plan.

**Q: Can I save call recordings?**
A: Not built-in, but can be added with webhooks.

**Q: How much does Vapi cost?**
A: Check https://vapi.ai/pricing (your key is provided).

**Q: Can I change the voice mid-call?**
A: No, voice is set at call start.

**Q: Do calls save automatically?**
A: No, but you can add recording via webhooks.

## 📚 Full Documentation Files

| File | Contains |
|------|----------|
| README.md | Complete technical docs |
| DEPLOYMENT.md | Railway deployment guide |
| QUICKSTART.md | 5-minute getting started |
| PROJECT_SUMMARY.md | High-level overview |
| CHEAT_SHEET.md | This file! |

## 🎓 Learning Resources

- Vapi Docs: https://docs.vapi.ai
- Web SDK: https://docs.vapi.ai/sdk/web
- Express.js: https://expressjs.com
- Railway: https://railway.app
- 11Labs: https://elevenlabs.io

## 🆘 Getting Help

1. Check the console (F12)
2. Check server logs (`npm start` output)
3. Review QUICKSTART.md
4. Check Vapi docs
5. Ask on Vapi community forum

---

**Your app is ready!** 🚀 Follow DEPLOYMENT.md to go live on Railway.
