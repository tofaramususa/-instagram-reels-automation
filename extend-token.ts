// Exchange short-lived (1hr) token for long-lived (60 days) token

import axios from 'axios';

const shortToken = process.env.INSTAGRAM_ACCESS_TOKEN;
const appId = process.env.FACEBOOK_APP_ID || process.env.INSTAGRAM_APP_ID;
const appSecret = process.env.FACEBOOK_APP_SECRET;

if (!shortToken) {
  console.error('❌ No token found in .env');
  process.exit(1);
}

if (!appId || !appSecret) {
  console.error('❌ Missing FACEBOOK_APP_ID or FACEBOOK_APP_SECRET in .env');
  console.log('\nAdd these to your .env file:');
  console.log('  FACEBOOK_APP_ID=your_app_id');
  console.log('  FACEBOOK_APP_SECRET=your_app_secret');
  console.log('\nFind them at: https://developers.facebook.com/apps/ → Your App → Settings → Basic\n');
  process.exit(1);
}

console.log('🔄 Exchanging token for long-lived version...\n');

async function extendToken() {
  try {
    const response = await axios.get('https://graph.facebook.com/v18.0/oauth/access_token', {
      params: {
        grant_type: 'fb_exchange_token',
        client_id: appId,
        client_secret: appSecret,
        fb_exchange_token: shortToken,
      },
    });

    const longToken = response.data.access_token;
    const expiresIn = response.data.expires_in;
    const days = Math.floor(expiresIn / 86400);

    console.log('✅ Token extended successfully!\n');
    console.log(`📅 Expires in: ${days} days\n`);
    console.log('📋 Update your .env file with this token:\n');
    console.log(`INSTAGRAM_ACCESS_TOKEN=${longToken}\n`);
    console.log('⚠️  Note: You\'ll need to refresh this token every 60 days\n');

    // Test the token works
    try {
      const testResponse = await axios.get('https://graph.facebook.com/v18.0/me/accounts', {
        params: {
          access_token: longToken,
        },
      });
      console.log(`✅ Token verified - found ${testResponse.data.data?.length || 0} Facebook Page(s)\n`);
    } catch {
      console.log('⚠️  Token extended but couldn\'t verify. Try using it anyway.\n');
    }

  } catch (error: any) {
    console.error('❌ Failed to extend token\n');

    if (error.response?.data?.error) {
      const err = error.response.data.error;
      console.error('Error:', err.message);
      console.error('Type:', err.type);

      if (err.code === 190) {
        console.log('\n🔧 Your current token is invalid. Get a new one from:');
        console.log('   https://developers.facebook.com/tools/explorer/\n');
      }
    } else {
      console.error('Error:', error.message);
    }

    process.exit(1);
  }
}

extendToken();
