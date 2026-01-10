// Get your Instagram User ID from your access token

import axios from 'axios';

const accessToken = process.env.INSTAGRAM_ACCESS_TOKEN;

if (!accessToken) {
  console.error('❌ Set your access token first:');
  console.log('   INSTAGRAM_ACCESS_TOKEN=your_token bun run get-user-id.ts\n');
  process.exit(1);
}

console.log('🔍 Looking up your Instagram User ID...\n');

async function getUserId() {
  try {
    // Method 1: Direct /me endpoint
    const response = await axios.get('https://graph.facebook.com/v18.0/me', {
      params: {
        fields: 'id,username,account_type',
        access_token: accessToken,
      },
    });

    console.log('✅ Found your account!\n');
    console.log('📋 Instagram User ID:', response.data.id);
    console.log('   Username:', response.data.username);
    console.log('   Account Type:', response.data.account_type);
    console.log('\n📝 Add this to your .env file:');
    console.log(`\nINSTAGRAM_USER_ID=${response.data.id}\n`);

    if (response.data.account_type !== 'BUSINESS' && response.data.account_type !== 'CREATOR') {
      console.log('⚠️  Warning: Your account type must be BUSINESS or CREATOR to post via API');
      console.log('   Convert here: https://help.instagram.com/502981923235522\n');
    }

  } catch (error: any) {
    console.error('❌ Failed to get user ID\n');

    if (error.response?.data?.error) {
      const err = error.response.data.error;
      console.error('Error:', err.message);
      console.error('Type:', err.type);
      console.error('Code:', err.code);

      if (err.code === 190) {
        console.log('\n🔧 Your access token is invalid or expired.');
        console.log('   Get a new one from: https://developers.facebook.com/tools/explorer/\n');
      }
    } else {
      console.error('Error:', error.message);
    }

    process.exit(1);
  }
}

getUserId();
