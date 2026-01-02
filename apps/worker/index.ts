import { InstagramClient } from '@instagram-automation/instagram';

// Configuration from environment variables
const config = {
  instagram: {
    userId: process.env.INSTAGRAM_USER_ID || '',
    accessToken: process.env.INSTAGRAM_ACCESS_TOKEN || '',
  },
  videoUrl: process.env.CLOUDFLARE_VIDEO_URL || '',
  caption: process.env.CAPTION || 'Check this out! 🎥',
};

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

  const client = new InstagramClient(config.instagram);

  try {
    const mediaId = await client.postVideo({
      videoUrl: config.videoUrl,
      caption: config.caption,
    });

    console.log('✅ Successfully posted to Instagram!');
    console.log('Media ID:', mediaId);
    return mediaId;
  } catch (error) {
    console.error('❌ Failed to post to Instagram:', error);
    throw error;
  }
}

// Run the post
postVideo()
  .then(() => {
    console.log('Done!');
    process.exit(0);
  })
  .catch((error) => {
    console.error('Error:', error);
    process.exit(1);
  });
