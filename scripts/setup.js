#!/usr/bin/env node

const fs = require('fs');
const path = require('path');
const readline = require('readline');

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

console.log('🚀 OpenBite Setup Wizard');
console.log('This will help you configure your environment variables.\n');

const configs = {
  web: {},
  api: {}
};

async function question(query) {
  return new Promise(resolve => rl.question(query, resolve));
}

async function setupAuth0() {
  console.log('\n🔐 Auth0 Configuration');
  console.log('Visit: https://auth0.com → Applications → Create Application');

  const domain = await question('Auth0 Domain (e.g., your-domain.auth0.com): ');
  const clientId = await question('Auth0 Client ID: ');
  const clientSecret = await question('Auth0 Client Secret: ');
  const audience = await question('Auth0 API Audience (e.g., https://openbite-api.com): ');

  configs.web.NEXT_PUBLIC_AUTH0_DOMAIN = domain;
  configs.web.NEXT_PUBLIC_AUTH0_CLIENT_ID = clientId;
  configs.web.AUTH0_SECRET = clientSecret;
  configs.web.AUTH0_BASE_URL = 'http://localhost:3000';
  configs.web.AUTH0_ISSUER_BASE_URL = `https://${domain}`;

  configs.api.AUTH0_DOMAIN = domain;
  configs.api.AUTH0_AUDIENCE = audience;
}

async function setupSupabase() {
  console.log('\n🗄️ Supabase Configuration');
  console.log('Visit: https://supabase.com → Create Project → Settings → API');

  const url = await question('Supabase URL (e.g., https://xxxxx.supabase.co): ');
  const anonKey = await question('Supabase Anon Key: ');
  const serviceKey = await question('Supabase Service Key: ');

  configs.web.NEXT_PUBLIC_SUPABASE_URL = url;
  configs.web.NEXT_PUBLIC_SUPABASE_ANON_KEY = anonKey;
  configs.web.NEXT_PUBLIC_API_URL = 'http://localhost:3001';

  configs.api.SUPABASE_URL = url;
  configs.api.SUPABASE_SERVICE_KEY = serviceKey;
}

async function setupGemini() {
  console.log('\n🤖 Google Gemini Configuration');
  console.log('Visit: https://makersuite.google.com/app/apikey');

  const apiKey = await question('Gemini API Key: ');
  configs.api.GEMINI_API_KEY = apiKey;
}

async function setupUSDA() {
  console.log('\n🥗 USDA FoodData Central Configuration');
  console.log('Visit: https://fdc.nal.usda.gov/api-guide.html');

  const apiKey = await question('USDA API Key: ');
  configs.api.USDA_API_KEY = apiKey;
}

async function setupSnowflake() {
  console.log('\n❄️ Snowflake Configuration (Optional)');
  const useSnowflake = await question('Set up Snowflake? (y/n): ');

  if (useSnowflake.toLowerCase() === 'y') {
    console.log('Visit: https://signup.snowflake.com');

    const account = await question('Snowflake Account (e.g., abc123.us-east-1.snowflakecomputing.com): ');
    const username = await question('Snowflake Username: ');
    const password = await question('Snowflake Password: ');

    configs.api.SNOWFLAKE_ACCOUNT = account;
    configs.api.SNOWFLAKE_USERNAME = username;
    configs.api.SNOWFLAKE_PASSWORD = password;
    configs.api.SNOWFLAKE_WAREHOUSE = 'COMPUTE_WH';
    configs.api.SNOWFLAKE_DATABASE = 'OPENBITE_DB';
    configs.api.SNOWFLAKE_SCHEMA = 'PUBLIC';
  }
}

async function setupGradient() {
  console.log('\n🧠 Gradient AI Configuration (Optional)');
  const useGradient = await question('Set up Gradient AI? (y/n): ');

  if (useGradient.toLowerCase() === 'y') {
    console.log('Visit: https://gradient.ai → Settings → API Keys');

    const accessToken = await question('Gradient Access Token: ');
    const workspaceId = await question('Gradient Workspace ID: ');

    configs.api.GRADIENT_ACCESS_TOKEN = accessToken;
    configs.api.GRADIENT_WORKSPACE_ID = workspaceId;
  }
}

function writeEnvFile(filePath, config) {
  const envContent = Object.entries(config)
    .map(([key, value]) => `${key}=${value}`)
    .join('\n');

  fs.writeFileSync(filePath, envContent);
  console.log(`✅ Created ${filePath}`);
}

async function main() {
  try {
    // Basic server config
    configs.api.NODE_ENV = 'development';
    configs.api.PORT = '3001';

    // Run setup steps
    await setupAuth0();
    await setupSupabase();
    await setupGemini();
    await setupUSDA();
    await setupSnowflake();
    await setupGradient();

    // Write environment files
    console.log('\n📝 Writing environment files...');

    writeEnvFile('web/.env.local', configs.web);
    writeEnvFile('api/.env', configs.api);

    console.log('\n🎉 Setup complete!');
    console.log('\nNext steps:');
    console.log('1. Run: npm install');
    console.log('2. Set up database: Copy database/schema.sql to Supabase SQL Editor');
    console.log('3. Seed database: Copy database/seed.sql to Supabase SQL Editor');
    console.log('4. Start development: npm run dev');
    console.log('\nFor detailed instructions, see SETUP.md');

  } catch (error) {
    console.error('❌ Setup failed:', error.message);
  } finally {
    rl.close();
  }
}

main();