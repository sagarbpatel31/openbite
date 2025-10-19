#!/usr/bin/env node

const fs = require('fs');
const path = require('path');

// Load environment variables
require('dotenv').config({ path: path.join(__dirname, '../api/.env') });

async function testSupabase() {
  console.log('🗄️ Testing Supabase connection...');

  try {
    const { createClient } = require('@supabase/supabase-js');
    const supabase = createClient(
      process.env.SUPABASE_URL,
      process.env.SUPABASE_SERVICE_KEY
    );

    // Test database connection
    const { data, error } = await supabase
      .from('foods_cache')
      .select('count(*)', { count: 'exact', head: true });

    if (error) throw error;

    console.log('✅ Supabase: Connected successfully');
    console.log(`   Foods in cache: ${data?.length || 0}`);
    return true;
  } catch (error) {
    console.log('❌ Supabase: Failed -', error.message);
    return false;
  }
}

async function testGemini() {
  console.log('🤖 Testing Google Gemini API...');

  try {
    const { GoogleGenerativeAI } = require('@google/generative-ai');
    const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

    const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });
    const result = await model.generateContent('Hello, test message');

    if (result.response.text()) {
      console.log('✅ Gemini: API key working');
      return true;
    }
    throw new Error('No response text');
  } catch (error) {
    console.log('❌ Gemini: Failed -', error.message);
    return false;
  }
}

async function testUSDA() {
  console.log('🥗 Testing USDA FoodData Central API...');

  try {
    const response = await fetch(
      `https://api.nal.usda.gov/fdc/v1/foods/search?query=apple&pageSize=1&api_key=${process.env.USDA_API_KEY}`
    );

    if (!response.ok) throw new Error(`HTTP ${response.status}`);

    const data = await response.json();
    if (data.foods && data.foods.length > 0) {
      console.log('✅ USDA: API key working');
      console.log(`   Found food: ${data.foods[0].description}`);
      return true;
    }
    throw new Error('No foods returned');
  } catch (error) {
    console.log('❌ USDA: Failed -', error.message);
    return false;
  }
}

async function testSnowflake() {
  console.log('❄️ Testing Snowflake connection...');

  if (!process.env.SNOWFLAKE_ACCOUNT) {
    console.log('⏭️ Snowflake: Skipped (not configured)');
    return true;
  }

  try {
    const snowflake = require('snowflake-sdk');

    const connection = snowflake.createConnection({
      account: process.env.SNOWFLAKE_ACCOUNT,
      username: process.env.SNOWFLAKE_USERNAME,
      password: process.env.SNOWFLAKE_PASSWORD
    });

    await new Promise((resolve, reject) => {
      connection.connect((err, conn) => {
        if (err) reject(err);
        else resolve(conn);
      });
    });

    console.log('✅ Snowflake: Connected successfully');

    connection.destroy();
    return true;
  } catch (error) {
    console.log('❌ Snowflake: Failed -', error.message);
    return false;
  }
}

async function testGradient() {
  console.log('🧠 Testing Gradient AI...');

  if (!process.env.GRADIENT_ACCESS_TOKEN) {
    console.log('⏭️ Gradient AI: Skipped (not configured)');
    return true;
  }

  try {
    const { Gradient } = require('gradient-ai');

    const gradient = new Gradient({
      accessToken: process.env.GRADIENT_ACCESS_TOKEN,
      workspaceId: process.env.GRADIENT_WORKSPACE_ID
    });

    const models = await gradient.listModels();

    if (models && models.length > 0) {
      console.log('✅ Gradient AI: Connected successfully');
      console.log(`   Available models: ${models.length}`);
      return true;
    }
    throw new Error('No models available');
  } catch (error) {
    console.log('❌ Gradient AI: Failed -', error.message);
    return false;
  }
}

async function testEnvironmentFiles() {
  console.log('📁 Checking environment files...');

  const webEnvPath = path.join(__dirname, '../web/.env.local');
  const apiEnvPath = path.join(__dirname, '../api/.env');

  let allGood = true;

  if (!fs.existsSync(webEnvPath)) {
    console.log('❌ Missing: web/.env.local');
    allGood = false;
  } else {
    console.log('✅ Found: web/.env.local');
  }

  if (!fs.existsSync(apiEnvPath)) {
    console.log('❌ Missing: api/.env');
    allGood = false;
  } else {
    console.log('✅ Found: api/.env');
  }

  return allGood;
}

async function main() {
  console.log('🚀 OpenBite Service Test Suite\n');

  const results = [];

  results.push(await testEnvironmentFiles());
  results.push(await testSupabase());
  results.push(await testGemini());
  results.push(await testUSDA());
  results.push(await testSnowflake());
  results.push(await testGradient());

  const passed = results.filter(Boolean).length;
  const total = results.length;

  console.log(`\n📊 Test Results: ${passed}/${total} passed`);

  if (passed === total) {
    console.log('🎉 All services are working correctly!');
    console.log('\nYou can now run: npm run dev');
    process.exit(0);
  } else {
    console.log('⚠️ Some services need attention. Check SETUP.md for help.');
    process.exit(1);
  }
}

// Handle graceful shutdown
process.on('SIGINT', () => {
  console.log('\n👋 Test cancelled');
  process.exit(0);
});

main().catch(error => {
  console.error('💥 Test suite failed:', error);
  process.exit(1);
});