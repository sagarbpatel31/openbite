# DigitalOcean Gradient AI Integration

## Overview
OpenBite integrates with **DigitalOcean Gradient AI**, their unified AI cloud platform that provides:

- 🖥️ **GPU Infrastructure**: Access to GPU Droplets and Bare Metal servers
- ⚡ **Serverless Inference**: Scalable model deployment without server management
- 🚀 **1-Click Models**: Instant deployment of popular LLMs
- 🔧 **Custom Models**: Deploy and fine-tune your own models

## How It's Used in OpenBite

### Personalized Nutrition Recommendations
The DigitalOcean Gradient AI service powers OpenBite's smart nutrition recommendations by:

1. **Analyzing meal data** (foods, portions, nutrition totals)
2. **Generating personalized suggestions** using AI models
3. **Providing actionable insights** with specific macro adjustments

### Implementation Details

**File**: `/api/src/services/gradientAI.ts`

```typescript
class DigitalOceanGradientAIService {
  // Uses DigitalOcean's unified AI platform
  private gradientApiUrl = 'https://gradient.run/api';
  private doToken = process.env.DO_ACCESS_TOKEN;

  async generatePersonalizedRecommendation(mealData) {
    // Calls DigitalOcean Gradient AI 1-Click Models
    // or custom nutrition analysis models
  }
}
```

### Features Powered by Gradient AI

1. **Smart Meal Tweaks** (`/api/routes/totals.ts`)
   - Analyzes nutrition balance
   - Suggests improvements with calorie/macro deltas

2. **Trend Analysis** (`/api/routes/gradient.ts`)
   - Identifies eating patterns over time
   - Provides personalized recommendations

3. **Quick Insights** (`/api/routes/gradient.ts`)
   - Instant nutrition feedback
   - AI-powered meal optimization

## Setup Instructions

### 1. DigitalOcean Account Setup
1. Create account at [cloud.digitalocean.com](https://cloud.digitalocean.com)
2. Navigate to **API** → **Tokens/Keys**
3. Generate a **Personal Access Token**

### 2. Gradient AI Access
1. Visit the Gradient AI section in DigitalOcean
2. Create a workspace for your nutrition models
3. Get your Gradient access credentials

### 3. Environment Configuration
Add to `/api/.env`:

```bash
# DigitalOcean Gradient AI
DO_ACCESS_TOKEN=your-digitalocean-access-token
GRADIENT_ACCESS_TOKEN=your-gradient-access-token
GRADIENT_WORKSPACE_ID=your-gradient-workspace-id
```

### 4. Model Deployment Options

#### Option A: Use 1-Click Models
- Deploy pre-trained LLMs instantly
- Great for general nutrition advice
- No custom training required

#### Option B: Custom Nutrition Model
- Fine-tune models on nutrition data
- More accurate, personalized recommendations
- Requires training data and setup

## API Endpoints

### Generate Recommendations
```bash
POST /gradient/recommendations
{
  "age": 25,
  "weight": 70,
  "activityLevel": "moderate",
  "recentMeals": [...]
}
```

### Analyze Trends
```bash
POST /gradient/trends
{
  "mealHistory": [...]
}
```

### Quick Insights
```bash
POST /gradient/insights
{
  "calories": 450,
  "protein": 25,
  "carbs": 45,
  "fat": 15,
  "foods": ["chicken", "rice", "vegetables"]
}
```

## Benefits for MLH Hackathon

✅ **Innovation**: Cutting-edge AI nutrition recommendations
✅ **Scalability**: DigitalOcean's cloud infrastructure
✅ **Performance**: GPU-accelerated model inference
✅ **Ease of Use**: 1-Click model deployment
✅ **Best Practice**: Industry-standard AI cloud platform

## Future Enhancements

1. **Real-time Model Training**: Continuously improve recommendations
2. **Multi-modal Analysis**: Combine text + image analysis
3. **Personalization Engine**: Learn individual user preferences
4. **Global Deployment**: Use DigitalOcean's worldwide infrastructure

---

*This integration showcases the power of DigitalOcean Gradient AI for building intelligent, scalable nutrition applications.*