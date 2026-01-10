import axios from 'axios';

export interface TokenInfo {
  accessToken: string;
  expiresAt: number; // Unix timestamp
  isExpired: boolean;
  daysRemaining: number;
}

export interface RefreshConfig {
  appId: string;
  appSecret: string;
}

export class TokenManager {
  private tokenFile = '.token-info.json';

  /**
   * Get token info and check expiration
   */
  async getTokenInfo(accessToken: string): Promise<TokenInfo> {
    try {
      const response = await axios.get('https://graph.facebook.com/v18.0/debug_token', {
        params: {
          input_token: accessToken,
          access_token: accessToken,
        },
      });

      const data = response.data.data;
      const expiresAt = data.expires_at * 1000; // Convert to milliseconds
      const now = Date.now();
      const daysRemaining = Math.floor((expiresAt - now) / (1000 * 60 * 60 * 24));

      return {
        accessToken,
        expiresAt,
        isExpired: data.is_valid === false || expiresAt < now,
        daysRemaining: Math.max(0, daysRemaining),
      };
    } catch (error: any) {
      // If debug_token fails, assume token is valid but unknown expiry
      console.warn('Could not check token expiration, assuming valid');
      return {
        accessToken,
        expiresAt: Date.now() + (60 * 24 * 60 * 60 * 1000), // Assume 60 days
        isExpired: false,
        daysRemaining: 60,
      };
    }
  }

  /**
   * Check if token needs refresh (< 7 days remaining)
   */
  needsRefresh(tokenInfo: TokenInfo): boolean {
    return tokenInfo.daysRemaining < 7 && tokenInfo.daysRemaining > 0;
  }

  /**
   * Refresh token to get new 60-day token
   */
  async refreshToken(currentToken: string, config: RefreshConfig): Promise<string> {
    try {
      console.log('🔄 Refreshing access token...');

      const response = await axios.get('https://graph.facebook.com/v18.0/oauth/access_token', {
        params: {
          grant_type: 'fb_exchange_token',
          client_id: config.appId,
          client_secret: config.appSecret,
          fb_exchange_token: currentToken,
        },
      });

      const newToken = response.data.access_token;
      console.log('✅ Token refreshed successfully! Valid for 60 more days.');

      return newToken;
    } catch (error: any) {
      console.error('❌ Failed to refresh token:', error.response?.data?.error?.message || error.message);
      throw new Error('Token refresh failed');
    }
  }

  /**
   * Auto-refresh token if needed
   */
  async autoRefresh(
    accessToken: string,
    config: RefreshConfig,
    onRefresh?: (newToken: string) => void
  ): Promise<string> {
    const tokenInfo = await this.getTokenInfo(accessToken);

    console.log(`📅 Token expires in ${tokenInfo.daysRemaining} days`);

    if (tokenInfo.isExpired) {
      throw new Error('Token has expired. Please get a new token from Facebook Graph API Explorer.');
    }

    if (this.needsRefresh(tokenInfo)) {
      console.log('⚠️  Token expires soon, refreshing...');
      const newToken = await this.refreshToken(accessToken, config);

      if (onRefresh) {
        onRefresh(newToken);
      }

      return newToken;
    }

    console.log('✅ Token is still valid');
    return accessToken;
  }

  /**
   * Check token and return status message
   */
  async checkToken(accessToken: string): Promise<{
    valid: boolean;
    message: string;
    daysRemaining: number;
  }> {
    try {
      const tokenInfo = await this.getTokenInfo(accessToken);

      if (tokenInfo.isExpired) {
        return {
          valid: false,
          message: 'Token has expired',
          daysRemaining: 0,
        };
      }

      if (tokenInfo.daysRemaining < 7) {
        return {
          valid: true,
          message: `Token expires in ${tokenInfo.daysRemaining} days - needs refresh`,
          daysRemaining: tokenInfo.daysRemaining,
        };
      }

      return {
        valid: true,
        message: `Token valid for ${tokenInfo.daysRemaining} days`,
        daysRemaining: tokenInfo.daysRemaining,
      };
    } catch (error) {
      return {
        valid: false,
        message: 'Could not verify token',
        daysRemaining: 0,
      };
    }
  }
}
