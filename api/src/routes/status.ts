import { Router } from 'express';

const router = Router();

// Check status of all integrated services
router.get('/', async (req, res) => {
  const services = {
    server: { status: 'healthy', timestamp: new Date().toISOString() },
    supabase: { status: 'unknown', message: 'Not tested' },
    gemini: { status: 'unknown', message: 'Not tested' },
    usda: { status: 'unknown', message: 'Not tested' },
    snowflake: { status: 'unknown', message: 'Not tested' },
    gradientAI: { status: 'unknown', message: 'Not tested' }
  };

  // Test Supabase
  try {
    const { createClient } = require('@supabase/supabase-js');
    const supabase = createClient(
      process.env.SUPABASE_URL!,
      process.env.SUPABASE_SERVICE_KEY!
    );

    const { error } = await supabase
      .from('foods_cache')
      .select('count(*)', { count: 'exact', head: true });

    if (error) throw error;
    services.supabase = { status: 'healthy', message: 'Connected successfully' };
  } catch (error) {
    services.supabase = {
      status: 'error',
      message: error instanceof Error ? error.message : 'Connection failed'
    };
  }

  // Test Gemini
  try {
    if (process.env.GEMINI_API_KEY) {
      services.gemini = { status: 'configured', message: 'API key present' };
    } else {
      services.gemini = { status: 'error', message: 'API key missing' };
    }
  } catch (error) {
    services.gemini = { status: 'error', message: 'Configuration error' };
  }

  // Test USDA
  try {
    if (process.env.USDA_API_KEY) {
      services.usda = { status: 'configured', message: 'API key present' };
    } else {
      services.usda = { status: 'error', message: 'API key missing' };
    }
  } catch (error) {
    services.usda = { status: 'error', message: 'Configuration error' };
  }

  // Test Snowflake
  try {
    if (process.env.SNOWFLAKE_ACCOUNT && process.env.SNOWFLAKE_USERNAME) {
      services.snowflake = { status: 'configured', message: 'Credentials present' };
    } else {
      services.snowflake = { status: 'not_configured', message: 'Optional service' };
    }
  } catch (error) {
    services.snowflake = { status: 'error', message: 'Configuration error' };
  }

  // Test Gradient AI
  try {
    if (process.env.GRADIENT_ACCESS_TOKEN && process.env.GRADIENT_WORKSPACE_ID) {
      services.gradientAI = { status: 'configured', message: 'Credentials present' };
    } else {
      services.gradientAI = { status: 'not_configured', message: 'Optional service' };
    }
  } catch (error) {
    services.gradientAI = { status: 'error', message: 'Configuration error' };
  }

  // Overall health
  const healthyCount = Object.values(services).filter(
    s => s.status === 'healthy' || s.status === 'configured'
  ).length;
  const totalCount = Object.keys(services).length;

  res.json({
    overall: {
      status: healthyCount >= 4 ? 'healthy' : 'degraded',
      healthy: healthyCount,
      total: totalCount
    },
    services,
    integrations: {
      'Google Gemini': '🤖 AI Vision & Text',
      'Gradient AI': '🧠 Personalized Insights',
      'Snowflake': '❄️ Data Analytics',
      'DigitalOcean': '🌊 Cloud Deployment',
      'Auth0': '🔐 Authentication',
      'Supabase': '🗄️ Database & Storage',
      'USDA': '🥗 Nutrition Data'
    }
  });
});

export default router;