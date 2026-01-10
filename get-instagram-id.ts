// Get Instagram Business Account ID through Facebook Page

import axios from 'axios';

const accessToken = process.env.INSTAGRAM_ACCESS_TOKEN;

if (!accessToken) {
  console.error('❌ Set your access token first:');
  console.log('   INSTAGRAM_ACCESS_TOKEN=your_token bun run get-instagram-id.ts\n');
  process.exit(1);
}

console.log('🔍 Finding your Instagram Business Account...\n');

async function getInstagramBusinessAccount() {
  try {
    // Step 1: Get all Facebook Pages for this user
    console.log('1️⃣ Getting your Facebook Pages...');
    const pagesResponse = await axios.get('https://graph.facebook.com/v18.0/me/accounts', {
      params: {
        access_token: accessToken,
      },
    });

    if (!pagesResponse.data.data || pagesResponse.data.data.length === 0) {
      console.error('❌ No Facebook Pages found');
      console.log('\n⚠️  You need to:');
      console.log('   1. Have a Facebook Page');
      console.log('   2. Link your Instagram Business Account to that Page');
      console.log('   3. Use a token with pages_read_engagement permission\n');
      process.exit(1);
    }

    console.log(`✅ Found ${pagesResponse.data.data.length} Facebook Page(s)\n`);

    // Step 2: Check each page for Instagram Business Account
    for (const page of pagesResponse.data.data) {
      console.log(`📄 Checking page: ${page.name} (ID: ${page.id})`);

      try {
        const igResponse = await axios.get(
          `https://graph.facebook.com/v18.0/${page.id}`,
          {
            params: {
              fields: 'instagram_business_account',
              access_token: page.access_token || accessToken,
            },
          }
        );

        if (igResponse.data.instagram_business_account) {
          const igAccountId = igResponse.data.instagram_business_account.id;

          // Get Instagram account details
          const igDetailsResponse = await axios.get(
            `https://graph.facebook.com/v18.0/${igAccountId}`,
            {
              params: {
                fields: 'id,username,name,profile_picture_url',
                access_token: page.access_token || accessToken,
              },
            }
          );

          console.log('\n✅ Found Instagram Business Account!\n');
          console.log('📋 Instagram Details:');
          console.log(`   User ID: ${igDetailsResponse.data.id}`);
          console.log(`   Username: @${igDetailsResponse.data.username}`);
          console.log(`   Name: ${igDetailsResponse.data.name}`);
          console.log(`\n📝 Add this to your .env file:\n`);
          console.log(`INSTAGRAM_USER_ID=${igDetailsResponse.data.id}\n`);
          console.log(`\n✅ This is linked to Facebook Page: ${page.name}\n`);

          return;
        } else {
          console.log('   ⚠️  No Instagram account linked to this page\n');
        }
      } catch (error: any) {
        console.log('   ⚠️  Could not check Instagram account for this page\n');
      }
    }

    console.error('❌ No Instagram Business Account found on any of your pages\n');
    console.log('🔧 To fix this:');
    console.log('   1. Go to your Instagram app');
    console.log('   2. Settings → Account → Switch to Professional Account');
    console.log('   3. Link it to your Facebook Page');
    console.log('   4. Make sure you have a Business or Creator account\n');
    console.log('   Guide: https://help.instagram.com/502981923235522\n');

  } catch (error: any) {
    console.error('❌ Failed to get Instagram account\n');

    if (error.response?.data?.error) {
      const err = error.response.data.error;
      console.error('Error:', err.message);
      console.error('Type:', err.type);
      console.error('Code:', err.code);

      if (err.code === 190) {
        console.log('\n🔧 Your access token is invalid or expired.');
        console.log('   Get a new one from: https://developers.facebook.com/tools/explorer/\n');
      } else if (err.code === 200) {
        console.log('\n🔧 Missing permissions. Get a new token with:');
        console.log('   - pages_read_engagement');
        console.log('   - pages_show_list');
        console.log('   - instagram_basic');
        console.log('   - instagram_content_publish\n');
      }
    } else {
      console.error('Error:', error.message);
    }

    process.exit(1);
  }
}

getInstagramBusinessAccount();
