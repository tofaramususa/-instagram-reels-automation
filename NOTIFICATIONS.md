# Notification Setup Guide

The Instagram Auto-Post tool now supports automatic notifications via Slack and Email.

## Features

- **Token Expiring Alerts**: Get notified when your token has < 7 days remaining
- **Auto-Refresh Success**: Confirmation when token is automatically refreshed
- **Post Success**: Notification when video is posted successfully
- **Post Failure**: Alert when posting fails

## Slack Setup

### Step 1: Create a Slack Webhook

1. Go to https://api.slack.com/messaging/webhooks
2. Click "Create your Slack app"
3. Choose "From scratch"
4. Name it "Instagram Auto-Post" and select your workspace
5. Go to "Incoming Webhooks" and activate it
6. Click "Add New Webhook to Workspace"
7. Select the channel where you want notifications
8. Copy the Webhook URL

### Step 2: Configure

Add to your `.env`:

```env
SLACK_WEBHOOK_URL=https://hooks.slack.com/services/YOUR/WEBHOOK/URL
```

That's it! Slack notifications are now enabled.

## Email Setup

### Option 1: Resend (Recommended - Free tier available)

1. Sign up at https://resend.com
2. Verify your domain (or use their test domain for development)
3. Create an API key
4. Add to `.env`:

```env
EMAIL_ENABLED=true
EMAIL_SERVICE=resend
EMAIL_API_KEY=re_your_api_key_here
EMAIL_FROM=noreply@yourdomain.com
EMAIL_TO=your@email.com
```

### Option 2: SendGrid

1. Sign up at https://sendgrid.com
2. Create an API key with "Mail Send" permissions
3. Verify your sender email
4. Add to `.env`:

```env
EMAIL_ENABLED=true
EMAIL_SERVICE=sendgrid
EMAIL_API_KEY=SG.your_api_key_here
EMAIL_FROM=verified@yourdomain.com
EMAIL_TO=your@email.com
```

## Notification Types

### 1. Token Expiring Soon

**When**: Token has < 7 days remaining
**Content**:
```
⚠️ Instagram Access Token expires in X days!
Please refresh your token soon to avoid service interruption.
Run: bun run extend-token.ts
```

### 2. Token Refreshed

**When**: Token successfully auto-refreshed
**Content**:
```
✅ Instagram Access Token refreshed successfully!
Token has been automatically renewed for another 60 days.
```

### 3. Post Success

**When**: Video posted successfully
**Content**:
```
✅ Video posted to Instagram!
Media ID: 123456789
Caption: Your caption...
```

### 4. Post Failure

**When**: Video posting fails
**Content**:
```
❌ Instagram post failed!
Error: [error message]
```

## Testing Notifications

Create a test script:

```typescript
import { Notifier } from '@instagram-automation/instagram';

const notifier = new Notifier({
  slack: {
    enabled: true,
    webhookUrl: process.env.SLACK_WEBHOOK_URL || '',
  },
  email: {
    enabled: true,
    service: 'resend',
    apiKey: process.env.EMAIL_API_KEY,
    from: process.env.EMAIL_FROM || '',
    to: process.env.EMAIL_TO || '',
  },
});

// Test notification
await notifier.notifyPostSuccess('test123', 'Test caption');
```

## Disabling Notifications

Simply don't set the environment variables:
- **Slack**: Don't set `SLACK_WEBHOOK_URL`
- **Email**: Set `EMAIL_ENABLED=false` or don't set email variables

The app will work fine without notifications.

## Troubleshooting

**Slack notifications not appearing?**
- Check that your webhook URL is correct
- Make sure the Slack app has permission to post in the channel
- Check Slack app settings are active

**Email not sending?**
- Verify your domain is configured (Resend/SendGrid)
- Check API key has correct permissions
- Ensure FROM email is verified
- Check spam folder

## Cost

- **Slack**: Free
- **Resend**: Free tier includes 3,000 emails/month
- **SendGrid**: Free tier includes 100 emails/day

For daily Instagram posts, you'll easily stay within free tiers.
