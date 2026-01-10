import axios from 'axios';

export { TokenManager, type TokenInfo, type RefreshConfig } from './token-manager';
export { Notifier, type NotificationConfig } from './notifier';

export interface InstagramConfig {
  userId: string;
  accessToken: string;
}

export interface PostVideoOptions {
  videoUrl: string;
  caption: string;
  coverUrl?: string;
}

export class InstagramClient {
  private config: InstagramConfig;
  private baseUrl = 'https://graph.facebook.com/v18.0';

  constructor(config: InstagramConfig) {
    this.config = config;
  }

  /**
   * Step 1: Create a media container for the video
   */
  async createMediaContainer(options: PostVideoOptions): Promise<string> {
    const { videoUrl, caption, coverUrl } = options;

    const params: any = {
      media_type: 'REELS',
      video_url: videoUrl,
      caption: caption,
      access_token: this.config.accessToken,
    };

    if (coverUrl) {
      params.cover_url = coverUrl;
    }

    const response = await axios.post(
      `${this.baseUrl}/${this.config.userId}/media`,
      null,
      { params }
    );

    return response.data.id;
  }

  /**
   * Step 2: Check container status (Instagram needs time to process video)
   */
  async checkContainerStatus(containerId: string): Promise<string> {
    const response = await axios.get(
      `${this.baseUrl}/${containerId}`,
      {
        params: {
          fields: 'status_code',
          access_token: this.config.accessToken,
        },
      }
    );

    return response.data.status_code;
  }

  /**
   * Step 3: Publish the media container
   */
  async publishMedia(containerId: string): Promise<string> {
    const response = await axios.post(
      `${this.baseUrl}/${this.config.userId}/media_publish`,
      null,
      {
        params: {
          creation_id: containerId,
          access_token: this.config.accessToken,
        },
      }
    );

    return response.data.id;
  }

  /**
   * Complete flow: Create, wait, and publish video
   */
  async postVideo(options: PostVideoOptions): Promise<string> {
    console.log('Creating media container...');
    const containerId = await this.createMediaContainer(options);
    console.log(`Container created: ${containerId}`);

    console.log('Waiting for Instagram to process video...');
    let status = 'IN_PROGRESS';
    let attempts = 0;
    const maxAttempts = 30;

    while (status === 'IN_PROGRESS' && attempts < maxAttempts) {
      await new Promise(resolve => setTimeout(resolve, 10000)); // Wait 10 seconds
      status = await this.checkContainerStatus(containerId);
      attempts++;
      console.log(`Status check ${attempts}/${maxAttempts}: ${status}`);
    }

    if (status !== 'FINISHED') {
      throw new Error(`Video processing failed with status: ${status}`);
    }

    console.log('Publishing video...');
    const mediaId = await this.publishMedia(containerId);
    console.log(`Video published successfully! Media ID: ${mediaId}`);

    return mediaId;
  }
}
