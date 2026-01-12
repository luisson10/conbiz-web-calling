# Deployment Guide: Vapi Multi-Tenant Web Calling on Railway

This guide explains how to deploy your Vapi multi-tenant web calling application to Railway.

## Prerequisites

- GitHub account (repository with your code)
- Railway account (free tier available at railway.app)
- Your `.env` configuration file
- Working application locally

## Step 1: Prepare Your Git Repository

### 1.1 Initialize Git (if not already done)

```bash
cd "c:\Users\luiss\Desktop\Conbiz web calling"
git init
git add .
git commit -m "Initial commit: Vapi multi-tenant web calling app"
```

### 1.2 Create GitHub Repository

1. Go to https://github.com/new
2. Create new repository (e.g., `vapi-web-calling`)
3. Do NOT initialize with README (you already have one)

### 1.3 Push to GitHub

```bash
git remote add origin https://github.com/YOUR_USERNAME/vapi-web-calling.git
git branch -M main
git push -u origin main
```

## Step 2: Create Railway Project

### 2.1 Sign Up / Login to Railway

- Visit https://railway.app
- Sign up or login with GitHub

### 2.2 Create New Project

1. Click "New Project"
2. Select "Deploy from GitHub repo"
3. Select your `vapi-web-calling` repository
4. Click "Deploy"

Railway will automatically:
- Detect Node.js application
- Install dependencies from `package.json`
- Build and deploy

## Step 3: Configure Environment Variables

### 3.1 In Railway Dashboard

1. Go to your project
2. Select the service
3. Click "Variables"
4. Add environment variables

### 3.2 Required Variables

Copy from your `.env` file and add each one:

```
PORT=3000
VAPI_PUBLIC_KEY=1d137768-5f18-4916-acbc-ad4241b2524d
JWT_SECRET=your-random-secret-key-here
CLIENT_1_NAME=Demo Client
CLIENT_1_PASSWORD=demo-password
CLIENT_1_AGENTS=agent-support,agent-sales,agent-scheduling
AGENT_SUPPORT_NAME=Support Agent
AGENT_SUPPORT_SIP_URI=sip:support@sip.vapi.ai
AGENT_SUPPORT_N8N_WEBHOOK=https://n8n.assetel.com/webhook/salud-y-hogar
AGENT_SALES_NAME=Sales Agent
AGENT_SALES_SIP_URI=sip:sales@sip.vapi.ai
AGENT_SALES_N8N_WEBHOOK=https://your-n8n.com/webhook/sales
AGENT_SCHEDULING_NAME=Scheduling Agent
AGENT_SCHEDULING_SIP_URI=sip:scheduling@sip.vapi.ai
AGENT_SCHEDULING_N8N_WEBHOOK=https://your-n8n.com/webhook/scheduling
```

### 3.3 Production Recommendations

When deploying to production, CHANGE:

1. **JWT_SECRET** - Generate random string
2. **CLIENT_X_PASSWORD** - Use strong passwords
3. **n8n webhook URLs** - Point to production

## Step 4: Verify Deployment

Check build logs in Railway dashboard. Should see:
```
✓ Loaded 1 clients
✓ Loaded 3 agents
Server running on port 3000
```

Get your public URL and test the application.

## Maintenance

- Weekly: Check logs
- Monthly: Update dependencies
- Push changes to GitHub (auto-deploys)

---

**Your application is now live!** 🚀

