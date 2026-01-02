// Verification script - checks if everything is set up correctly

console.log('🔍 Verifying Instagram Auto-Post Setup...\n');

// Check environment variables
const requiredVars = [
  'INSTAGRAM_USER_ID',
  'INSTAGRAM_ACCESS_TOKEN',
  'CLOUDFLARE_VIDEO_URL',
];

let allGood = true;

console.log('Environment Variables:');
for (const varName of requiredVars) {
  const value = process.env[varName];
  if (!value) {
    console.log(`  ❌ ${varName}: NOT SET`);
    allGood = false;
  } else {
    // Show first 10 characters for security
    const preview = value.substring(0, 10) + '...';
    console.log(`  ✅ ${varName}: ${preview}`);
  }
}

const caption = process.env.CAPTION || 'Check this out! 🎥';
console.log(`  ℹ️  CAPTION: "${caption}"\n`);

if (!allGood) {
  console.log('❌ Missing required environment variables!');
  console.log('\nPlease set them in your .env file:');
  console.log('  cp .env.example .env');
  console.log('  # Then edit .env with your values\n');
  process.exit(1);
}

console.log('✅ All environment variables are set!');
console.log('\nWhat will happen when you run `bun start`:');
console.log('  1. Connect to Instagram Graph API');
console.log('  2. Create media container with your video URL');
console.log('  3. Wait for Instagram to download and process video (up to 5 minutes)');
console.log('  4. Publish video to your Instagram account');
console.log('  5. Return the media ID\n');

console.log('Ready to post! Run:');
console.log('  bun start\n');
