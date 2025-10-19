# OpenBite Service Accounts Setup Guide

This guide will walk you through setting up all the required service accounts and API keys for OpenBite.

## 🚀 Quick Start Checklist

- [ ] 1. Supabase Project Setup
- [ ] 2. Auth0 Application Setup
- [ ] 3. Google Gemini API Setup
- [ ] 4. USDA FoodData Central API
- [ ] 5. Snowflake Account Setup
- [ ] 6. Gradient AI Account Setup
- [ ] 7. DigitalOcean Account Setup
- [ ] 8. Environment Variables Configuration

---

## 1. 🗄️ Supabase Setup

### Create Project
1. Go to [supabase.com](https://supabase.com)
2. Click "Start your project" → "New Project"
3. Choose organization and fill in:
   - **Project Name**: `openbite`
   - **Database Password**: (generate strong password)
   - **Region**: Choose closest to your users
4. Click "Create new project"

### Get API Keys
1. Go to **Settings** → **API**
2. Copy these values:
   ```
   Project URL: https://xxxxx.supabase.co
   Project API Keys:
   - anon/public: eyJhbGc...
   - service_role: eyJhbGc... (keep this secret!)
   ```

### Set up Database
1. Go to **SQL Editor**
2. Copy and paste the contents of `database/schema.sql`
3. Click "Run" to create all tables
4. Copy and paste the contents of `database/seed.sql`
5. Click "Run" to populate with sample data

### Set up Storage
1. Go to **Storage**
2. Create a new bucket called `food-photos`
3. Set bucket to **Public** (for easier image access)
4. Upload policies will be handled by RLS

---

## 2. 🔐 Auth0 Setup

### Create Application
1. Go to [auth0.com](https://auth0.com) → Sign up/Login
2. Go to **Applications** → **Create Application**
3. Choose:
   - **Name**: `OpenBite`
   - **Application Type**: Single Page Application
4. Click "Create"

### Configure Application
1. Go to **Settings** tab
2. Configure **Application URIs**:
   ```
   Allowed Callback URLs:
   http://localhost:3000/api/auth/callback

   Allowed Logout URLs:
   http://localhost:3000

   Allowed Web Origins:
   http://localhost:3000
   ```
3. Save changes

### Enable Social Connections
1. Go to **Authentication** → **Social**
2. Enable **Google** and **GitHub**
3. For each provider, add your OAuth app credentials

### Create API
1. Go to **Applications** → **APIs** → **Create API**
2. Fill in:
   - **Name**: `OpenBite API`
   - **Identifier**: `https://openbite-api.com`
   - **Signing Algorithm**: RS256
3. Click "Create"

### Get Values
```
Domain: your-domain.auth0.com
Client ID: xxxxx
Client Secret: xxxxx (keep secret!)
API Identifier: https://openbite-api.com
```

---

## 3. 🤖 Google Gemini API Setup

### Enable API
1. Go to [Google AI Studio](https://makersuite.google.com/app/apikey)
2. Sign in with Google account
3. Click "Create API Key"
4. Choose "Create API key in new project" or select existing project
5. Copy the generated API key

### Alternative: Google Cloud Console
1. Go to [Google Cloud Console](https://console.cloud.google.com)
2. Create new project or select existing
3. Enable **Generative AI API**
4. Go to **APIs & Services** → **Credentials**
5. Click "Create Credentials" → "API Key"
6. Copy the API key

### Get Values
```
API Key: AIzaSyxxxxx (keep secret!)
```

---

## 4. 🥗 USDA FoodData Central API

### Get API Key (Free!)
1. Go to [USDA FDC API Portal](https://fdc.nal.usda.gov/api-guide.html)
2. Click "Get an API Key"
3. Fill out the registration form:
   - **Email**: Your email
   - **Organization**: Your organization/personal
   - **Intended Use**: Nutrition tracking application
4. Check your email for the API key

### Get Values
```
API Key: xxxxx (free, but keep secure)
```

---

## 5. ❄️ Snowflake Setup

### Create Account
1. Go to [Snowflake](https://signup.snowflake.com)
2. Sign up for **30-day free trial**
3. Choose:
   - **Edition**: Standard
   - **Cloud Provider**: AWS/Azure/GCP (your preference)
   - **Region**: Closest to your users
4. Verify email and complete setup

### Initial Configuration
1. Log into Snowflake Web UI
2. Create warehouse:
   ```sql
   CREATE WAREHOUSE COMPUTE_WH
   WITH WAREHOUSE_SIZE = 'X-SMALL'
   AUTO_SUSPEND = 60;
   ```
3. Create database:
   ```sql
   CREATE DATABASE OPENBITE_DB;
   USE DATABASE OPENBITE_DB;
   CREATE SCHEMA PUBLIC;
   ```

### Get Values
```
Account: your-account.region.snowflakecomputing.com
Username: your-username
Password: your-password
Warehouse: COMPUTE_WH
Database: OPENBITE_DB
Schema: PUBLIC
```

---

## 6. 🧠 Gradient AI Setup

### Create Account
1. Go to [Gradient AI](https://gradient.ai)
2. Sign up for an account
3. Complete email verification

### Get API Access
1. Go to **Settings** → **API Keys**
2. Click "Generate New API Key"
3. Copy the access token
4. Note your workspace ID (visible in dashboard URL)

### Get Values
```
Access Token: xxxxx (keep secret!)
Workspace ID: xxxxx
```

---

## 7. 🌊 DigitalOcean Setup

### Create Account
1. Go to [DigitalOcean](https://www.digitalocean.com)
2. Sign up and verify email
3. Add payment method (may get free credits)

### For Deployment (Later)
1. Install **doctl** CLI tool
2. Connect GitHub repository
3. Use the provided `.do/app.yaml` configuration

### Get Values
```
Account: Set up for later deployment
```

---

## 8. ⚙️ Environment Variables Setup

### Frontend (.env.local)
Create `web/.env.local`:
```env
# Auth0
NEXT_PUBLIC_AUTH0_DOMAIN=your-domain.auth0.com
NEXT_PUBLIC_AUTH0_CLIENT_ID=your-client-id
AUTH0_SECRET=your-auth0-secret
AUTH0_BASE_URL=http://localhost:3000
AUTH0_ISSUER_BASE_URL=https://your-domain.auth0.com

# Supabase
NEXT_PUBLIC_SUPABASE_URL=https://xxxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-supabase-anon-key

# API
NEXT_PUBLIC_API_URL=http://localhost:3001
```

### Backend (.env)
Create `api/.env`:
```env
# Server
NODE_ENV=development
PORT=3001

# Auth0
AUTH0_DOMAIN=your-domain.auth0.com
AUTH0_AUDIENCE=https://openbite-api.com

# Supabase
SUPABASE_URL=https://xxxxx.supabase.co
SUPABASE_SERVICE_KEY=your-supabase-service-key

# Google Gemini
GEMINI_API_KEY=your-gemini-api-key

# USDA
USDA_API_KEY=your-usda-api-key

# Snowflake
SNOWFLAKE_ACCOUNT=your-account.region.snowflakecomputing.com
SNOWFLAKE_USERNAME=your-username
SNOWFLAKE_PASSWORD=your-password
SNOWFLAKE_WAREHOUSE=COMPUTE_WH
SNOWFLAKE_DATABASE=OPENBITE_DB
SNOWFLAKE_SCHEMA=PUBLIC

# Gradient AI
GRADIENT_ACCESS_TOKEN=your-gradient-access-token
GRADIENT_WORKSPACE_ID=your-workspace-id
```

---

## 9. ✅ Test Your Setup

### Install Dependencies
```bash
cd openbite
npm install
```

### Test Backend
```bash
cd api
npm run dev

# Test endpoints:
curl http://localhost:3001/health
curl http://localhost:3001/public/stats
```

### Test Frontend
```bash
cd web
npm run dev

# Visit: http://localhost:3000
```

### Test Services
1. **Supabase**: Upload a photo → should store in storage
2. **Gemini**: Analyze photo → should return food candidates
3. **Auth0**: Click login → should redirect to Auth0
4. **USDA**: Calculate nutrition → should return macro data
5. **Snowflake**: Check `/snowflake/health` endpoint
6. **Gradient**: Test `/gradient/quick-insights` endpoint

---

## 🔧 Troubleshooting

### Common Issues

**"Unauthorized" errors**
- Check API keys are correctly set
- Verify environment variables are loaded
- Check Auth0 domain and audience match

**CORS errors**
- Verify Auth0 callback URLs
- Check Supabase project settings
- Ensure frontend/backend URLs match

**Database connection errors**
- Verify Supabase service key has correct permissions
- Check RLS policies are set up correctly
- Ensure database schema is created

**Snowflake connection issues**
- Verify account URL format
- Check warehouse is running
- Ensure user has proper permissions

---

## 🚀 Ready to Deploy?

Once all services are working locally:

1. **DigitalOcean**: Push to GitHub and deploy using `.do/app.yaml`
2. **Environment Variables**: Add all production keys to DigitalOcean App settings
3. **Database**: Update URLs to use production Supabase instance
4. **Auth0**: Add production callback URLs

You're now ready to run OpenBite with all services integrated! 🎉