# Instagram Auto-Post

Simple Instagram video posting automation using Bun and Instagram Graph API.

## Structure

```
instagram-auto-post/
├── packages/
│   └── instagram/     - Instagram Graph API client
└── apps/
    └── worker/        - Simple upload script
```

## Setup

### 1. Install Bun

```bash
curl -fsSL https://bun.sh/install | bash
```

### 2. Install Dependencies

```bash
bun install
```

### 3. Configure Instagram API

1. Create a [Facebook Developer Account](https://developers.facebook.com/)
2. Create a new app
3. Add Instagram Graph API product
4. Connect your Instagram Business/Creator account
5. Generate a long-lived access token (60 days)
6. Get your Instagram User ID

[Full Instagram API Setup Guide](https://developers.facebook.com/docs/instagram-api/getting-started)

### 4. Environment Variables

Copy `.env.example` to `.env`:

```bash
cp .env.example .env
```

Edit `.env` with your credentials:

```env
INSTAGRAM_USER_ID=your_instagram_user_id
INSTAGRAM_ACCESS_TOKEN=your_access_token
CLOUDFLARE_VIDEO_URL=https://your-video-url.com/video.mp4
CAPTION=Check this out! 🎥
```

## Usage

Simply run:

```bash
bun start
```

This will:
1. Read video URL from `CLOUDFLARE_VIDEO_URL`
2. Post to Instagram with the provided caption
3. Exit when complete

## Video Requirements

Instagram Reels requirements:
- **Duration**: Max 90 seconds
- **Format**: MP4
- **Aspect Ratio**: 9:16 (vertical) recommended
- **Resolution**: 1080x1920 recommended
- **URL**: Must be publicly accessible (HTTPS)

## Automatic Token Refresh

The tool now automatically checks your token expiration and refreshes it when < 7 days remain!

**Setup (Optional but Recommended):**

Add to your `.env`:
```env
FACEBOOK_APP_ID=your_app_id
FACEBOOK_APP_SECRET=your_app_secret
```

When you run `bun start`, the tool will:
1. Check token expiration (days remaining)
2. Auto-refresh if < 7 days (extends to 60 days)
3. Notify you to update `.env` with new token

**Manual refresh:**
```bash
bun run extend-token.ts
```

## Notifications

Get notified about token expiration and post status via Slack or Email!

**Setup Slack (Optional):**
1. Create webhook: https://api.slack.com/messaging/webhooks
2. Add to `.env`: `SLACK_WEBHOOK_URL=your_webhook_url`

**Setup Email (Optional):**
```env
EMAIL_ENABLED=true
EMAIL_SERVICE=resend
EMAIL_API_KEY=your_api_key
EMAIL_FROM=noreply@yourdomain.com
EMAIL_TO=your@email.com
```

See [NOTIFICATIONS.md](./NOTIFICATIONS.md) for detailed setup.

## Important Notes

1. **Token Auto-Refresh**: Tokens are automatically refreshed when < 7 days remain (if Facebook App credentials are set).

2. **Rate Limits**: Instagram allows approximately 25 posts per day for new accounts.

3. **Video URL**: The video must be hosted at a publicly accessible URL. Cloudflare R2, AWS S3, or any CDN works.

4. **Business Account**: Your Instagram account must be a Business or Creator account, not a personal account.

## How to Schedule (Optional)

To run this daily, use cron:

```bash
crontab -e
```

Add this line to post daily at 10 AM:

```
0 10 * * * cd /path/to/instagram-auto-post && bun start
```

Or use a service like:
- **Railway**: Deploy and use their cron feature
- **Render**: Deploy as a cron job
- **GitHub Actions**: Use scheduled workflows

## API Reference

The Instagram package exports:

```typescript
import { InstagramClient } from '@instagram-automation/instagram';

const client = new InstagramClient({
  userId: 'your_user_id',
  accessToken: 'your_token',
});

await client.postVideo({
  videoUrl: 'https://example.com/video.mp4',
  caption: 'My caption',
  coverUrl?: 'https://example.com/cover.jpg', // Optional
});
```

## Troubleshooting

**"Container status is ERROR"**
- Check that your video URL is publicly accessible
- Ensure video meets Instagram requirements (duration, format)
- Verify your access token is valid

**"Invalid access token"**
- Generate a new long-lived token
- Make sure your Instagram account is connected to your Facebook app

**"Media container creation failed"**
- Verify your Instagram User ID is correct
- Check that your account is a Business or Creator account

## License

MIT
