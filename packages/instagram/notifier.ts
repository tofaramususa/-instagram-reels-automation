import axios from 'axios';

export interface NotificationConfig {
  email?: {
    enabled: boolean;
    service: 'resend' | 'sendgrid' | 'smtp';
    apiKey?: string;
    from: string;
    to: string;
  };
  slack?: {
    enabled: boolean;
    webhookUrl: string;
  };
}

export class Notifier {
  private config: NotificationConfig;

  constructor(config: NotificationConfig) {
    this.config = config;
  }

  /**
   * Send notification about token status
   */
  async notifyTokenExpiring(daysRemaining: number): Promise<void> {
    const message = `⚠️ Instagram Access Token expires in ${daysRemaining} days!`;
    const details = `Please refresh your token soon to avoid service interruption.\n\nRun: bun run extend-token.ts`;

    await this.send('Token Expiring Soon', message, details);
  }

  /**
   * Send notification about token refresh success
   */
  async notifyTokenRefreshed(): Promise<void> {
    const message = '✅ Instagram Access Token refreshed successfully!';
    const details = 'Token has been automatically renewed for another 60 days.';

    await this.send('Token Refreshed', message, details);
  }

  /**
   * Send notification about posting success
   */
  async notifyPostSuccess(mediaId: string, caption: string): Promise<void> {
    const message = '✅ Video posted to Instagram!';
    const details = `Media ID: ${mediaId}\nCaption: ${caption.substring(0, 100)}...`;

    await this.send('Instagram Post Success', message, details);
  }

  /**
   * Send notification about posting failure
   */
  async notifyPostFailure(error: string): Promise<void> {
    const message = '❌ Instagram post failed!';
    const details = `Error: ${error}`;

    await this.send('Instagram Post Failed', message, details);
  }

  /**
   * Generic send method
   */
  private async send(subject: string, message: string, details: string): Promise<void> {
    const promises: Promise<void>[] = [];

    if (this.config.slack?.enabled) {
      promises.push(this.sendSlack(subject, message, details));
    }

    if (this.config.email?.enabled) {
      promises.push(this.sendEmail(subject, message, details));
    }

    if (promises.length === 0) {
      console.log(`[Notification] ${message}`);
      return;
    }

    await Promise.allSettled(promises);
  }

  /**
   * Send Slack notification
   */
  private async sendSlack(subject: string, message: string, details: string): Promise<void> {
    if (!this.config.slack?.webhookUrl) {
      return;
    }

    try {
      await axios.post(this.config.slack.webhookUrl, {
        text: `*${subject}*\n${message}\n\n${details}`,
        blocks: [
          {
            type: 'header',
            text: {
              type: 'plain_text',
              text: subject,
            },
          },
          {
            type: 'section',
            text: {
              type: 'mrkdwn',
              text: message,
            },
          },
          {
            type: 'section',
            text: {
              type: 'mrkdwn',
              text: details,
            },
          },
        ],
      });

      console.log('📱 Slack notification sent');
    } catch (error) {
      console.error('Failed to send Slack notification:', error);
    }
  }

  /**
   * Send email notification (using Resend)
   */
  private async sendEmail(subject: string, message: string, details: string): Promise<void> {
    if (!this.config.email?.apiKey || !this.config.email?.from || !this.config.email?.to) {
      return;
    }

    try {
      if (this.config.email.service === 'resend') {
        await axios.post(
          'https://api.resend.com/emails',
          {
            from: this.config.email.from,
            to: this.config.email.to,
            subject: subject,
            html: `
              <h2>${message}</h2>
              <p>${details.replace(/\n/g, '<br>')}</p>
              <hr>
              <p style="color: #666; font-size: 12px;">
                Instagram Auto-Post Notification
              </p>
            `,
          },
          {
            headers: {
              Authorization: `Bearer ${this.config.email.apiKey}`,
              'Content-Type': 'application/json',
            },
          }
        );

        console.log('📧 Email notification sent');
      } else if (this.config.email.service === 'sendgrid') {
        await axios.post(
          'https://api.sendgrid.com/v3/mail/send',
          {
            personalizations: [
              {
                to: [{ email: this.config.email.to }],
                subject: subject,
              },
            ],
            from: { email: this.config.email.from },
            content: [
              {
                type: 'text/html',
                value: `
                  <h2>${message}</h2>
                  <p>${details.replace(/\n/g, '<br>')}</p>
                `,
              },
            ],
          },
          {
            headers: {
              Authorization: `Bearer ${this.config.email.apiKey}`,
              'Content-Type': 'application/json',
            },
          }
        );

        console.log('📧 Email notification sent via SendGrid');
      }
    } catch (error) {
      console.error('Failed to send email notification:', error);
    }
  }
}
