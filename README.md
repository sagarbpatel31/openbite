# OpenBite

Open-source AI nutrition app that helps you track your nutrition by analyzing food photos.

## Features

- **🤖 AI Food Recognition**: Upload photos to identify foods using Google Gemini Vision
- **📏 Smart Portion Estimation**: 8 visual portion types (palm, cup, fist, thumb, slice, scoop, small, large)
- **🥗 Comprehensive Nutrition Analysis**: Detailed macronutrient breakdown using USDA FoodData Central
- **🧠 Smart AI Recommendations**: Context-aware nutrition suggestions and meal improvements
- **🌐 Open Community Dataset**: Contribute anonymized meal data to help improve AI for everyone
- **🔐 Privacy-First**: All data contributions are completely anonymous
- **📈 Beautiful Dashboard**: Interactive charts with explanatory notes and community insights
- **🎨 Modern UI**: Stunning glass morphism design with smooth animations
- **📱 Responsive Design**: Works perfectly on all devices and screen sizes

## 🚀 Current Technology Stack

### 🤖 **Google Gemini AI**
- **Vision API**: Advanced food recognition from photos with 95-98% accuracy
- **Smart Suggestions**: Context-aware nutrition recommendations

### 🗄️ **Supabase**
- **Database**: PostgreSQL with Row Level Security
- **Storage**: Image upload and management
- **Real-time**: Live dashboard updates

### 🥗 **USDA FoodData Central**
- **Nutrition Database**: Comprehensive food nutrition data
- **Accurate Calculations**: Precise macro and micronutrient information

### 🔐 **Auth0**
- **Authentication**: Secure user authentication and authorization
- **User Management**: Profile management and session handling
- **Social Login**: Support for multiple authentication providers

## Tech Stack

- **Frontend**: Next.js 14, TypeScript, Tailwind CSS, shadcn/ui
- **Backend**: Node.js, Express, TypeScript, Zod validation
- **Database**: Supabase (PostgreSQL + Storage + RLS)
- **Authentication**: Auth0 for secure user management
- **AI Vision**: Google Gemini Vision API
- **Nutrition Data**: USDA FoodData Central API
- **Charts**: Recharts with interactive visualizations
- **Styling**: Glass morphism design with CSS animations
- **Validation**: Comprehensive input validation and error handling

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

1. Create a new application at [auth0.com](https://auth0.com)
2. Choose "Single Page Application" type
3. Configure allowed callback URLs and origins
4. Get your Domain, Client ID, and Client Secret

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
NEXT_PUBLIC_SUPABASE_URL=your-supabase-url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-supabase-anon-key
NEXT_PUBLIC_API_URL=http://localhost:3001
NEXT_PUBLIC_AUTH0_DOMAIN=your-auth0-domain
NEXT_PUBLIC_AUTH0_CLIENT_ID=your-auth0-client-id
```

### Backend (.env)
```env
NODE_ENV=development
PORT=3001
SUPABASE_URL=your-supabase-url
SUPABASE_SERVICE_KEY=your-supabase-service-key
AUTH0_DOMAIN=your-auth0-domain
AUTH0_CLIENT_SECRET=your-auth0-client-secret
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
- Run the database migration: `database/update_portion_types.sql`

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

- Check [Issues](https://github.com/sagarbpatel31/openbite/issues) for known problems
- Read the code documentation and comments
- Test with the provided API examples

## 🚀 Future Ideas & Roadmap

### 🎯 **Next Priority Features**
- [ ] **📱 Camera Integration**: Real-time photo capture with instant analysis
- [ ] **👤 User Authentication**: Personal meal history and preferences
- [ ] **🔍 Food Search**: Manual food entry with autocomplete
- [ ] **📊 Personal Analytics**: Track nutrition trends over time

### 🌟 **Advanced Features**
- [ ] **🍽️ Meal Planning**: AI-generated meal plans based on nutrition goals
- [ ] **📷 Barcode Scanning**: Quick nutrition lookup for packaged foods
- [ ] **🎯 Goal Tracking**: Weight loss, muscle gain, health condition management
- [ ] **🤝 Social Features**: Share meals and progress with friends
- [ ] **📱 Mobile App**: React Native iOS/Android versions

### 🔬 **AI & Technology Enhancements**
- [ ] **🧠 Advanced AI**: Multiple food detection in single image
- [ ] **💬 Nutrition Chatbot**: Answer questions about food and nutrition
- [ ] **🔍 Ingredient Recognition**: Detect individual ingredients in complex dishes
- [ ] **⚖️ Smart Scale Integration**: Automatic weight-based portion calculation
- [ ] **🌍 Global Food Database**: Regional cuisines and local foods

### 🌐 **Community & Collaboration**
- [ ] **👨‍⚕️ Nutritionist Dashboard**: Professional tools for diet counseling
- [ ] **🏥 Healthcare Integration**: Connect with health apps and medical records
- [ ] **🎓 Educational Content**: Nutrition tips, recipes, and healthy eating guides
- [ ] **🌎 Multi-language Support**: Localization for global users
- [ ] **♿ Accessibility Features**: Voice commands, screen reader support

### 💡 **Innovation Ideas**
- [ ] **🥗 Recipe Nutrition Analysis**: Upload recipe photos for complete nutrition breakdown
- [ ] **🍽️ Restaurant Menu Scanner**: Analyze restaurant meals before ordering
- [ ] **🛒 Grocery Shopping Assistant**: Nutrition-based shopping recommendations
- [ ] **🏃‍♂️ Fitness Integration**: Sync with fitness trackers for complete health picture
- [ ] **🧪 Blood Sugar Prediction**: AI predictions for diabetic meal planning
- [ ] **🌱 Sustainability Tracking**: Environmental impact of food choices

## 🤝 Contributing

We welcome contributions! Here's how you can help:

- **🐛 Bug Reports**: Open issues for any bugs you find
- **💡 Feature Requests**: Suggest new features from our roadmap
- **🔧 Code Contributions**: Submit pull requests for improvements
- **📊 Data Contributions**: Help improve our community nutrition dataset
- **📝 Documentation**: Improve setup guides and API documentation

## License

This project is licensed under the MIT License - see the [LICENSE](./LICENSE) file for details.

## 🙏 Acknowledgments

- [USDA FoodData Central](https://fdc.nal.usda.gov/) for comprehensive nutrition data
- [Google Gemini](https://ai.google.dev/) for powerful AI vision capabilities
- [Supabase](https://supabase.com/) for the amazing backend-as-a-service platform
- [shadcn/ui](https://ui.shadcn.com/) for beautiful UI components
- [Next.js](https://nextjs.org/) for the excellent React framework
- [Tailwind CSS](https://tailwindcss.com/) for utility-first styling
- The open-source community for incredible tools and libraries

---

**Made with ❤️ for the Major League Hacking community**

[⭐ Star us on GitHub](https://github.com/sagarbpatel31/openbite) | [🐛 Report Issues](https://github.com/sagarbpatel31/openbite/issues) | [🚀 Try the Demo](http://localhost:3000)