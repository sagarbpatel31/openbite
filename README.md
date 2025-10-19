# OpenBite

Open-source AI nutrition app that helps you track your nutrition by analyzing food photos.

## Features

- **🤖 AI Food Recognition**: Upload photos to identify foods using Google Gemini Vision
- **📏 Smart Portion Estimation**: Visual presets (palm, cup, fist, thumb) with intelligent sizing
- **🥗 Comprehensive Nutrition Analysis**: Detailed macronutrient breakdown using USDA FoodData Central
- **🧠 Personalized AI Recommendations**: Gradient AI-powered nutrition insights and meal planning
- **📊 Advanced Analytics**: Snowflake-powered data analytics and trend analysis
- **🌐 Open Dataset**: Contribute anonymized meal data to help the community
- **🔐 Privacy-First**: Optional privacy mode to keep your data completely private
- **📈 Beautiful Dashboard**: Interactive visualizations and community insights
- **📱 Camera Integration**: Real-time photo capture with instant analysis
- **☁️ Cloud Deployment**: Ready for DigitalOcean App Platform deployment

## 🚀 Integrated Services

**OpenBite leverages ALL the latest AI and cloud technologies:**

### 🤖 **Google Gemini AI**
- **Vision API**: Advanced food recognition from photos
- **Text API**: Smart nutrition recommendations and meal insights

### 🧠 **Gradient AI**
- **Personalized Recommendations**: AI-powered nutrition advice based on user profile
- **Meal Planning**: Custom meal plans with macro targeting
- **Trend Analysis**: Intelligent analysis of eating patterns and progress

### ❄️ **Snowflake Data Cloud**
- **Advanced Analytics**: Population-level nutrition insights
- **Data Warehousing**: Scalable storage for community nutrition data
- **Real-time Sync**: Automatic data pipeline from Supabase to Snowflake

### 🌊 **DigitalOcean**
- **App Platform**: Full-stack deployment with automatic scaling
- **Container Registry**: Docker-based deployment pipeline
- **Global CDN**: Fast content delivery worldwide

### 🔐 **Auth0**
- **Social Login**: GitHub and Google authentication
- **Secure API**: JWT-based API authentication
- **User Management**: Complete user profile management

## Tech Stack

- **Frontend**: Next.js 14, TypeScript, Tailwind CSS, shadcn/ui, React Query
- **Backend**: Node.js, Express, TypeScript
- **Database**: Supabase (PostgreSQL + Storage)
- **Authentication**: Auth0 (GitHub/Google Social Login)
- **AI Vision**: Google Gemini Vision API
- **AI Insights**: Gradient AI for personalized recommendations
- **Data Analytics**: Snowflake Data Cloud
- **Deployment**: DigitalOcean App Platform
- **Nutrition Data**: USDA FoodData Central API
- **Charts**: Recharts with interactive visualizations

## Getting Started

### Prerequisites

- Node.js 18+
- npm or yarn
- Supabase account
- Auth0 account
- Google Cloud account (for Gemini API)
- USDA FoodData Central API key (free)

### Quick Setup

1. **Clone the repository:**
```bash
git clone https://github.com/yourusername/openbite.git
cd openbite
```

2. **Install dependencies:**
```bash
npm install
```

3. **Set up environment variables:**
```bash
# Copy environment files
cp web/.env.example web/.env.local
cp api/.env.example api/.env
```

4. **Configure services:** (see detailed setup below)
   - Create Supabase project and database
   - Set up Auth0 application
   - Get Google Gemini API key
   - Get USDA API key

5. **Initialize database:**
```bash
# Run in your Supabase SQL editor
# 1. Copy and run: database/schema.sql
# 2. Copy and run: database/seed.sql
```

6. **Start development servers:**
```bash
npm run dev
```

The app will be available at:
- Frontend: http://localhost:3000
- Backend API: http://localhost:3001

### Detailed Service Setup

#### 1. Supabase Setup

1. Create a new project at [supabase.com](https://supabase.com)
2. Go to Settings > API to get your URL and keys
3. Run the SQL scripts:
   - In Supabase dashboard > SQL Editor, copy and run `database/schema.sql`
   - Then copy and run `database/seed.sql`
4. Enable Row Level Security (RLS) if not automatically enabled

#### 2. Auth0 Setup

1. Create an account at [auth0.com](https://auth0.com)
2. Create a new application (Single Page Application)
3. Configure:
   - Allowed Callback URLs: `http://localhost:3000/api/auth/callback`
   - Allowed Logout URLs: `http://localhost:3000`
   - Allowed Web Origins: `http://localhost:3000`
4. Enable GitHub and Google social connections
5. Create an API for the backend with identifier (e.g., `https://openbite-api.com`)

#### 3. Google Gemini API

1. Go to [Google AI Studio](https://makersuite.google.com/app/apikey)
2. Create a new API key
3. Enable the Generative AI API

#### 4. USDA FoodData Central API

1. Go to [FDC API](https://fdc.nal.usda.gov/api-guide.html)
2. Sign up for a free API key
3. No additional configuration needed

## Environment Setup

### Frontend (.env.local)
```env
NEXT_PUBLIC_AUTH0_DOMAIN=your-domain.auth0.com
NEXT_PUBLIC_AUTH0_CLIENT_ID=your-client-id
NEXT_PUBLIC_SUPABASE_URL=your-supabase-url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-supabase-anon-key
NEXT_PUBLIC_API_URL=http://localhost:3001
```

### Backend (.env)
```env
NODE_ENV=development
PORT=3001
AUTH0_DOMAIN=your-domain.auth0.com
AUTH0_AUDIENCE=your-api-identifier
SUPABASE_URL=your-supabase-url
SUPABASE_SERVICE_KEY=your-supabase-service-key
GEMINI_API_KEY=your-gemini-api-key
USDA_API_KEY=your-usda-api-key
```

## Project Structure

```
openbite/
├── web/                 # Next.js frontend
│   ├── src/
│   │   ├── app/        # App router pages
│   │   ├── components/ # React components
│   │   ├── lib/        # Utilities and configurations
│   │   └── types/      # TypeScript types
│   └── public/         # Static assets
├── api/                # Express.js backend
│   ├── src/
│   │   ├── routes/     # API routes
│   │   ├── services/   # Business logic
│   │   ├── middleware/ # Express middleware
│   │   └── types/      # TypeScript types
│   └── dist/           # Compiled JavaScript
└── docs/               # Documentation
```

## API Documentation

### Core Endpoints

#### `/analyze` - Food Recognition
Analyzes uploaded food photos using Google Gemini Vision.

**POST** `/analyze`
```json
{
  "imageUrl": "https://example.com/food-image.jpg"
}
```

**Response:**
```json
{
  "candidates": [
    {
      "label": "grilled chicken breast",
      "confidence": 0.95
    },
    {
      "label": "steamed broccoli",
      "confidence": 0.88
    }
  ]
}
```

#### `/totals` - Nutrition Calculation
Calculates nutrition totals and provides smart recommendations.

**POST** `/totals`
```json
{
  "items": [
    {
      "label": "chicken breast",
      "portion": "palm",
      "grams": 120
    }
  ]
}
```

**Response:**
```json
{
  "totals": {
    "calories": 198,
    "protein": 37.2,
    "carbs": 0,
    "fat": 4.3,
    "fiber": 0
  },
  "tweak": {
    "text": "Great protein choice! Consider adding some vegetables for fiber.",
    "deltas": { "calories": 25, "protein": 2, "carbs": 5, "fat": 0 }
  },
  "breakdown": [...]
}
```

#### `/contribute` - Dataset Contribution
Contributes anonymized meal data to the public dataset.

**POST** `/contribute`
```json
{
  "items": [...],
  "totals": {...},
  "timestamp": "2024-01-15T12:00:00Z"
}
```

#### `/public/stats` - Dashboard Statistics
Returns aggregated statistics for the dashboard.

**GET** `/public/stats`
```json
{
  "totalItems": 1250,
  "topLabels": [
    { "label": "chicken breast", "count": 89 },
    { "label": "rice", "count": 67 }
  ],
  "calorieDistribution": [
    { "range": "200-400", "count": 45 },
    { "range": "400-600", "count": 78 }
  ]
}
```

### Testing the API

You can test the API endpoints using the test data provided:

```bash
# Test nutrition calculation
curl -X POST http://localhost:3001/totals \
  -H "Content-Type: application/json" \
  -d '{
    "items": [
      {"label": "rice", "portion": "cup", "grams": 150},
      {"label": "chicken", "portion": "palm", "grams": 120},
      {"label": "guacamole", "portion": "thumb", "grams": 18}
    ]
  }'

# Expected: ~430-470 calories total
```

## Deployment

### Frontend (Vercel)

1. Connect your GitHub repository to Vercel
2. Set environment variables in Vercel dashboard
3. Deploy automatically on push to main

### Backend (Railway/DigitalOcean)

1. Create a new service
2. Connect your repository
3. Set environment variables
4. Deploy with automatic builds

### Database (Supabase)

- Supabase handles hosting automatically
- Set up production environment variables
- Consider upgrading to Pro for production use

## Development Scripts

```bash
# Install dependencies for both frontend and backend
npm install

# Start both development servers
npm run dev

# Start only frontend
npm run dev:web

# Start only backend
npm run dev:api

# Build both projects
npm run build

# Type check both projects
npm run type-check

# Lint both projects
npm run lint
```

## Troubleshooting

### Common Issues

**"Module not found" errors:**
```bash
rm -rf node_modules package-lock.json
npm install
```

**Database connection issues:**
- Check Supabase URL and keys
- Ensure RLS policies are set up correctly
- Verify database tables exist

**API errors:**
- Check environment variables are set
- Verify API keys are valid
- Check CORS settings

**Build failures:**
```bash
npm run type-check
npm run lint
```

### Getting Help

- Check [Issues](https://github.com/yourusername/openbite/issues) for known problems
- Join our [Discord](https://discord.gg/openbite) community
- Read the [Contributing Guide](./CONTRIBUTING.md)

## Features Roadmap

- [ ] Mobile app (React Native)
- [ ] Meal planning and recipes
- [ ] Barcode scanning
- [ ] Integration with fitness trackers
- [ ] Multi-language support
- [ ] Advanced analytics and insights
- [ ] Social features and meal sharing
- [ ] Nutritionist collaboration tools

## Contributing

We welcome contributions! Please see our [Contributing Guide](./CONTRIBUTING.md) for details.

## License

This project is licensed under the MIT License - see the [LICENSE](./LICENSE) file for details.

## Acknowledgments

- [USDA FoodData Central](https://fdc.nal.usda.gov/) for comprehensive nutrition data
- [Google Gemini](https://ai.google.dev/) for powerful AI vision capabilities
- [Supabase](https://supabase.com/) for the amazing backend-as-a-service platform
- [shadcn/ui](https://ui.shadcn.com/) for beautiful UI components
- The open-source community for incredible tools and libraries

---

**Made with ❤️ for the open-source community**

[⭐ Star us on GitHub](https://github.com/yourusername/openbite) | [🐛 Report Issues](https://github.com/yourusername/openbite/issues) | [💬 Join Discord](https://discord.gg/openbite)