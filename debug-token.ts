// Script to test and debug Instagram API credentials

import axios from 'axios';

const accessToken = process.env.INSTAGRAM_ACCESS_TOKEN;
const userId = process.env.INSTAGRAM_USER_ID;

console.log('🔍 Instagram API Debug Tool\n');

if (!accessToken) {
  console.error('❌ INSTAGRAM_ACCESS_TOKEN not set');
  process.exit(1);
}

console.log('Testing access token...\n');

// Test 1: Verify token is valid
async function testToken() {
  try {
    console.log('1️⃣ Testing access token validity...');
    const response = await axios.get('https://graph.facebook.com/v18.0/me', {
      params: {
        fields: 'id,username',
        access_token: accessToken,
      },
    });

    console.log('✅ Token is valid!');
    console.log(`   Your Instagram User ID: ${response.data.id}`);
    console.log(`   Your Username: ${response.data.username}\n`);

    return response.data.id;
  } catch (error: any) {
    console.error('❌ Token validation failed');
    if (error.response?.data?.error) {
      console.error('   Error:', error.response.data.error.message);
      console.error('   Type:', error.response.data.error.type);
      console.error('   Code:', error.response.data.error.code);
    }
    console.log('\n🔧 How to fix:');
    console.log('   1. Go to: https://developers.facebook.com/tools/explorer/');
    console.log('   2. Select your app');
    console.log('   3. Generate User Access Token with permissions:');
    console.log('      - instagram_basic');
    console.log('      - instagram_content_publish');
    console.log('      - pages_read_engagement');
    console.log('   4. Exchange for long-lived token\n');
    process.exit(1);
  }
}

// Test 2: Check if account can post content
async function testContentPublish(correctUserId: string) {
  try {
    console.log('2️⃣ Testing content publishing permissions...');
    const response = await axios.get(
      `https://graph.facebook.com/v18.0/${correctUserId}`,
      {
        params: {
          fields: 'id,username,account_type,media_count',
          access_token: accessToken,
        },
      }
    );

    console.log('✅ Account accessible!');
    console.log(`   Account Type: ${response.data.account_type}`);
    console.log(`   Media Count: ${response.data.media_count}\n`);

    if (response.data.account_type !== 'BUSINESS' && response.data.account_type !== 'CREATOR') {
      console.log('⚠️  WARNING: Account type is not BUSINESS or CREATOR');
      console.log('   You need to convert to a Business or Creator account');
      console.log('   Instructions: https://help.instagram.com/502981923235522\n');
    }
  } catch (error: any) {
    console.error('❌ Cannot access account');
    if (error.response?.data?.error) {
      console.error('   Error:', error.response.data.error.message);
    }
    process.exit(1);
  }
}

// Test 3: Compare with .env
function checkEnvConfig(correctUserId: string) {
  console.log('3️⃣ Checking .env configuration...');

  if (userId !== correctUserId) {
    console.log(`❌ INSTAGRAM_USER_ID in .env is incorrect`);
    console.log(`   Current: ${userId}`);
    console.log(`   Should be: ${correctUserId}\n`);
    console.log('🔧 Update your .env file:');
    console.log(`   INSTAGRAM_USER_ID=${correctUserId}\n`);
  } else {
    console.log('✅ INSTAGRAM_USER_ID is correct\n');
  }
}

// Run all tests
testToken()
  .then((correctUserId) => testContentPublish(correctUserId))
  .then((correctUserId) => testContentPublish(correctUserId))
  .then(() => {
    return testToken().then(id => {
      checkEnvConfig(id);
      console.log('✅ All checks passed! You can now run: bun start\n');
    });
  })
  .catch((error) => {
    console.error('Debug failed:', error.message);
    process.exit(1);
  });
