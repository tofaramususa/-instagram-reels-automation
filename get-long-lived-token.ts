// Exchange short-lived token for long-lived token (60 days)

import axios from 'axios';

const shortLivedToken = process.env.SHORT_LIVED_TOKEN;
const appId = process.env.INSTAGRAM_APP_ID || process.env.FACEBOOK_APP_ID;
const appSecret = process.env.FACEBOOK_APP_SECRET;

console.log('🔄 Exchanging for long-lived token...\n');

if (!shortLivedToken) {
  console.error('❌ Missing SHORT_LIVED_TOKEN');
  console.log('\nUsage:');
  console.log('  1. Get short-lived token from: https://developers.facebook.com/tools/explorer/');
  console.log('  2. Run: SHORT_LIVED_TOKEN=your_token FACEBOOK_APP_ID=your_app_id FACEBOOK_APP_SECRET=your_secret bun run get-long-lived-token.ts\n');
  process.exit(1);
}

if (!appId || !appSecret) {
  console.error('❌ Missing FACEBOOK_APP_ID or FACEBOOK_APP_SECRET');
  console.log('\nFind these in your Facebook App Dashboard:');
  console.log('  https://developers.facebook.com/apps/\n');
  process.exit(1);
}

async function exchangeToken() {
  try {
    const response = await axios.get('https://graph.facebook.com/v18.0/oauth/access_token', {
      params: {
        grant_type: 'fb_exchange_token',
        client_id: appId,
        client_secret: appSecret,
        fb_exchange_token: shortLivedToken,
      },
    });

    const longLivedToken = response.data.access_token;
    const expiresIn = response.data.expires_in;

    console.log('✅ Long-lived token generated!');
    console.log(`   Expires in: ${expiresIn} seconds (${Math.floor(expiresIn / 86400)} days)\n`);
    console.log('📋 Copy this token to your .env file:\n');
    console.log(`INSTAGRAM_ACCESS_TOKEN=${longLivedToken}\n`);

    // Now get the Instagram User ID
    console.log('Getting your Instagram User ID...');
    const meResponse = await axios.get('https://graph.facebook.com/v18.0/me', {
      params: {
        fields: 'id,username',
        access_token: longLivedToken,
      },
    });

    console.log(`\n✅ Your Instagram User ID: ${meResponse.data.id}`);
    console.log(`   Username: @${meResponse.data.username}\n`);
    console.log('📋 Add this to your .env file:\n');
    console.log(`INSTAGRAM_USER_ID=${meResponse.data.id}\n`);

  } catch (error: any) {
    console.error('❌ Failed to exchange token');
    if (error.response?.data?.error) {
      console.error('   Error:', error.response.data.error.message);
    } else {
      console.error('   Error:', error.message);
    }
    process.exit(1);
  }
}

exchangeToken();
