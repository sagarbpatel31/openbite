# 🚀 OpenBite Quick Start Guide

Get OpenBite running in 5 minutes!

## Prerequisites

- Node.js 18+
- npm or yarn
- Free accounts for required services

## 🏃‍♂️ Quick Setup

### 1. Clone and Install
```bash
git clone https://github.com/yourusername/openbite.git
cd openbite
npm install
```

### 2. Set Up Services

#### Essential Services (Required)
1. **Supabase** (Database + Storage)
   - Create project at [supabase.com](https://supabase.com)
   - Get URL and keys from Settings > API

2. **Google Gemini** (AI Vision)
   - Get API key from [Google AI Studio](https://makersuite.google.com/app/apikey)

3. **USDA FoodData Central** (Nutrition Data)
   - Get free API key from [FDC API](https://fdc.nal.usda.gov/api-guide.html)

#### Optional Services
- **Auth0** (Authentication)
- **Snowflake** (Analytics)
- **Gradient AI** (Advanced recommendations)

### 3. Environment Setup
```bash
npm run setup
```
Follow the prompts to configure your services.

### 4. Database Setup
1. Go to your Supabase dashboard
2. Open SQL Editor
3. Copy and run `database/schema.sql`
4. Copy and run `database/seed.sql`

### 5. Start Development
```bash
npm run dev
```

- Frontend: http://localhost:3000
- Backend API: http://localhost:3001

## 🧪 Test Your Setup
```bash
npm run test-services
```

## 📚 What's Next?

- **Set up Auth0**: Follow the detailed guide in [SETUP.md](./SETUP.md)
- **Configure optional services**: Snowflake for analytics, Gradient AI for advanced features
- **Deploy to production**: Use the DigitalOcean App Platform config in `.do/app.yaml`

## 🆘 Need Help?

- Check [SETUP.md](./SETUP.md) for detailed instructions
- Run `npm run test-services` to diagnose issues
- Open an issue on GitHub

---

**That's it!** You should now have OpenBite running locally. Upload a food photo and start tracking your nutrition! 🍎📊