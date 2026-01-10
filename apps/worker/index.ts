import { InstagramClient, TokenManager, Notifier } from '@instagram-automation/instagram';

// Configuration from environment variables
const config = {
  instagram: {
    userId: process.env.INSTAGRAM_USER_ID || '',
    accessToken: process.env.INSTAGRAM_ACCESS_TOKEN || '',
  },
  facebook: {
    appId: process.env.FACEBOOK_APP_ID || '',
    appSecret: process.env.FACEBOOK_APP_SECRET || '',
  },
  videoUrl: process.env.CLOUDFLARE_VIDEO_URL || '',
  caption: process.env.CAPTION || 'Check this out! 🎥',
  notifications: {
    slack: {
      enabled: !!process.env.SLACK_WEBHOOK_URL,
      webhookUrl: process.env.SLACK_WEBHOOK_URL || '',
    },
    email: {
      enabled: !!process.env.EMAIL_ENABLED,
      service: (process.env.EMAIL_SERVICE || 'resend') as 'resend' | 'sendgrid',
      apiKey: process.env.EMAIL_API_KEY,
      from: process.env.EMAIL_FROM || '',
      to: process.env.EMAIL_TO || '',
    },
  },
};

// Initialize services
const tokenManager = new TokenManager();
const notifier = new Notifier(config.notifications);

async function postVideo() {
  // Validate configuration
  if (!config.instagram.userId) {
    throw new Error('Missing INSTAGRAM_USER_ID environment variable');
  }
  if (!config.instagram.accessToken) {
    throw new Error('Missing INSTAGRAM_ACCESS_TOKEN environment variable');
  }
  if (!config.videoUrl) {
    throw new Error('Missing CLOUDFLARE_VIDEO_URL environment variable');
  }

  console.log('Starting Instagram post...');
  console.log('Video URL:', config.videoUrl);
  console.log('Caption:', config.caption.substring(0, 50) + (config.caption.length > 50 ? '...' : ''));

  // Step 1: Check and refresh token if needed
  let accessToken = config.instagram.accessToken;

  try {
    const tokenStatus = await tokenManager.checkToken(accessToken);
    console.log(`\n${tokenStatus.message}`);

    // Auto-refresh if needed and credentials available
    if (tokenStatus.daysRemaining < 7 && config.facebook.appId && config.facebook.appSecret) {
      console.log('\n⚠️  Token expiring soon, attempting auto-refresh...');

      try {
        accessToken = await tokenManager.autoRefresh(
          accessToken,
          {
            appId: config.facebook.appId,
            appSecret: config.facebook.appSecret,
          },
          (newToken) => {
            console.log('\n✅ Token refreshed! Update your .env file with:');
            console.log(`INSTAGRAM_ACCESS_TOKEN=${newToken}\n`);
          }
        );

        // Notify about successful refresh
        await notifier.notifyTokenRefreshed();
      } catch (refreshError: any) {
        console.error('❌ Auto-refresh failed:', refreshError.message);
        await notifier.notifyTokenExpiring(tokenStatus.daysRemaining);
      }
    } else if (tokenStatus.daysRemaining < 7) {
      console.log('\n⚠️  Token expiring soon but auto-refresh not configured');
      console.log('Add FACEBOOK_APP_ID and FACEBOOK_APP_SECRET to .env for auto-refresh\n');
      await notifier.notifyTokenExpiring(tokenStatus.daysRemaining);
    }
  } catch (error) {
    console.warn('Could not check token status, proceeding anyway...');
  }

  // Step 2: Post video to Instagram
  const client = new InstagramClient({
    userId: config.instagram.userId,
    accessToken,
  });

  try {
    const mediaId = await client.postVideo({
      videoUrl: config.videoUrl,
      caption: config.caption,
    });

    console.log('\n✅ Successfully posted to Instagram!');
    console.log('Media ID:', mediaId);

    // Send success notification
    await notifier.notifyPostSuccess(mediaId, config.caption);

    return mediaId;
  } catch (error: any) {
    console.error('\n❌ Failed to post to Instagram:', error.message);

    // Send failure notification
    await notifier.notifyPostFailure(error.message);

    throw error;
  }
}

// Run the post
postVideo()
  .then(() => {
    console.log('\nDone!');
    process.exit(0);
  })
  .catch((error) => {
    console.error('\nError:', error.message);
    process.exit(1);
  });
