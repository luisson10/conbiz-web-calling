# Deployment Guide: Railway

This guide walks you through deploying your Vapi Web Calling app to Railway in under 10 minutes.

## What is Railway?

Railway is a modern hosting platform that:
- Auto-detects Node.js applications
- Builds and deploys automatically from Git
- Manages environment variables easily
- Provides a free tier (perfect for getting started)
- Gives you a live URL instantly

## Prerequisites

Before deploying:
- [ ] Git installed on your machine
- [ ] GitHub account (for pushing code)
- [ ] Railway account (free at https://railway.app)
- [ ] Your Vapi API Key: `1d137768-5f18-4916-acbc-ad4241b2524d`

## Step 1: Initialize Git Repository

From your project directory:

```bash
cd "c:\Users\luiss\Desktop\Conbiz web calling"

# Initialize git
git init

# Add all files
git add .

# Create initial commit
git commit -m "Initial commit: Vapi web calling platform"
```

## Step 2: Create GitHub Repository

1. Go to https://github.com/new
2. Create a new repository (e.g., `vapi-web-calling`)
3. Choose:
   - Repository name: `vapi-web-calling`
   - Description: "Vapi Web Calling Platform"
   - Public or Private (your choice)
   - **DO NOT** initialize with README (we already have one)
4. Click "Create repository"

## Step 3: Push Code to GitHub

Copy the commands shown after creating your repo:

```bash
git remote add origin https://github.com/YOUR-USERNAME/vapi-web-calling.git
git branch -M main
git push -u origin main
```

Your code is now on GitHub!

## Step 4: Deploy to Railway

### Option A: One-Click Deploy (Easiest)

1. Go to https://railway.app
2. Click "Login" (or sign up if new)
3. Click "New Project"
4. Select "Deploy from GitHub"
5. Authorize Railway to access your GitHub
6. Select your `vapi-web-calling` repository
7. Railway automatically detects it's a Node.js project
8. Click "Deploy"

That's it! Railway builds and deploys automatically.

### Option B: Manual Deploy (If Option A Doesn't Work)

1. Go to https://railway.app/dashboard
2. Click "New Project"
3. Click "Deploy from GitHub repo"
4. Select your repository
5. Railway will auto-detect and deploy

## Step 5: Configure Environment Variables

After deployment:

1. In Railway dashboard, click on your project
2. Click the "Variables" tab
3. Click "New Variable"
4. Add your Vapi API Key:
   - **Key**: `VAPI_PUBLIC_KEY`
   - **Value**: `1d137768-5f18-4916-acbc-ad4241b2524d`
5. Click "Add"
6. Railway automatically redeploys with the new variable

## Step 6: Get Your Live URL

1. In Railway dashboard, go to "Deployments" tab
2. Find the latest deployment (green checkmark = success)
3. Click on it to see the URL
4. Your app is live at: `https://your-app-name.railway.app`
5. Share this URL with anyone to use your voice calling platform!

## Verification Checklist

Once deployed, verify everything works:

- [ ] Visit your Railway URL
- [ ] See the agent cards loading
- [ ] Click "Start Call" button
- [ ] See the microphone permission prompt
- [ ] Talk to the agent
- [ ] See real-time transcript
- [ ] Click "End Call" to disconnect
- [ ] Visit `/admin.html` to manage agents
- [ ] Create a new agent
- [ ] Test calling the new agent

## Common Issues and Solutions

### "Build Failed" Error

**Cause**: Dependencies not installing properly

**Solution**:
1. Verify all files are pushed to GitHub
2. Check `package.json` exists in root
3. Try redeploying from Railway dashboard: Click "Redeploy"

### "Cannot GET /"

**Cause**: Express server not serving static files

**Solution**:
1. Check that `public/` folder exists in your repo
2. Verify `index.html` is in the `public/` folder
3. Check server.js has `app.use(express.static(...))`

### "API key error" or "Call failed to start"

**Cause**: VAPI_PUBLIC_KEY not set in Railway

**Solution**:
1. Go to Railway dashboard
2. Click Variables tab
3. Verify `VAPI_PUBLIC_KEY` is set to `1d137768-5f18-4916-acbc-ad4241b2524d`
4. Wait 30 seconds for redeploy
5. Refresh your app

### "Agents not loading"

**Cause**: Server not creating data directory

**Solution**:
1. First time accessing, the server creates `data/agents.json`
2. Wait 10 seconds and refresh the page
3. Check Railway logs: Click "Logs" tab in deployment

### "Microphone permission denied"

**Cause**: Browser blocked microphone

**Solution**:
1. Browser settings → Site Settings → Microphone
2. Find your Railway URL
3. Change permission to "Allow"
4. Refresh page and try again

## Making Changes After Deployment

The beauty of Railway is that changes are deployed automatically:

1. Make changes to your code locally
2. Commit and push to GitHub:
   ```bash
   git add .
   git commit -m "Update agents"
   git push
   ```
3. Railway detects the push
4. Railway rebuilds and redeploys automatically
5. Your live site updates within 2 minutes

## Monitoring Your App

### View Logs
Click "Logs" tab in your deployment to see:
- Server startup messages
- API requests
- Errors and issues

### Monitor Performance
Railway shows:
- CPU usage
- Memory usage
- Network activity
- Deployment history

### Scale Up (Optional)
If you get lots of users:
1. Click "Settings"
2. Increase "Instance Size"
3. Railway handles it automatically

## Next Steps

After deployment:

1. **Share the URL**: Give your Railway URL to users
2. **Add More Agents**: Use admin dashboard to create agents
3. **Monitor Usage**: Check Railway logs for API activity
4. **Update Code**: Make changes locally, push to GitHub, auto-deploy
5. **Customize**: Modify agents, prompts, and voice IDs as needed

## Updating Your Vapi API Key (If Needed)

If you ever need to change your API key:

1. Get your new key from Vapi dashboard
2. In Railway Variables, update `VAPI_PUBLIC_KEY`
3. Railway auto-redeploys
4. Done!

## Getting Help

- **Vapi Documentation**: https://docs.vapi.ai
- **Railway Documentation**: https://docs.railway.app
- **This Repo**: Check README.md and code comments

## Security Notes

- [ ] ✅ Your public API key is safe (it's public-facing by design)
- [ ] ✅ Agent data is stored locally on Railway
- [ ] ✅ `.env` file is never committed to Git (check `.gitignore`)
- [ ] ✅ Railway provides free HTTPS (secure connection)

If you ever need a private API key:
- Keep it only in Railway Variables (never in code)
- Set it as an environment variable: `VAPI_PRIVATE_KEY`
- Use it only server-side, never expose to frontend

## Done! 🎉

Your Vapi Web Calling platform is now live on Railway!

Share your URL with anyone to start making voice calls with AI agents.
