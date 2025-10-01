// BridgeClient - Interacts with bantu-ai-bridge APIs
import { Config } from './config';

export class BridgeClient {
  config: Config;
  constructor(config: Config) {
    this.config = config;
  }
  async transferToken(fromChain: string, toChain: string, amount: number): Promise<boolean> {
    // Real token transfer API call
    const response = await fetch(`${this.config.bridgeUrl}/api/bridge/transfer-token`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${this.config.apiKey}`
      },
      body: JSON.stringify({ fromChain, toChain, amount })
    });
    if (!response.ok) throw new Error('Token transfer failed');
    const result = await response.json();
    return result.success === true;
  }

  async transferMessage(fromChain: string, toChain: string, message: any): Promise<boolean> {
    // Real message transfer API call
    const response = await fetch(`${this.config.bridgeUrl}/api/bridge/transfer-message`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${this.config.apiKey}`
      },
      body: JSON.stringify({ fromChain, toChain, message })
    });
    if (!response.ok) throw new Error('Message transfer failed');
    const result = await response.json();
    return result.success === true;
  }
}
