// ChainClient - Interacts with bantu-ai-chain APIs
import { Config } from './config';

export class ChainClient {
  async submitProposal({ title, description }: { title: string; description: string }): Promise<boolean> {
    // Real API call to submit governance proposal
    const response = await fetch(`${this.config.chainUrl}/api/governance/proposal`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${this.config.apiKey}`
      },
      body: JSON.stringify({ title, description })
    });
    if (!response.ok) throw new Error('Proposal submission failed');
    const result = await response.json();
    return result.success === true;
  }
  config: Config;
  constructor(config: Config) {
    this.config = config;
  }
  async getChainState(): Promise<any> {
    // Real API call to chain state endpoint
    const response = await fetch(`${this.config.chainUrl}/api/chain/state`, {
      method: 'GET',
      headers: { 'Authorization': `Bearer ${this.config.apiKey}` }
    });
    if (!response.ok) throw new Error('Failed to fetch chain state');
    return await response.json();
  }

  async stake(account: string, amount: number): Promise<boolean> {
    // Real staking API call
    const response = await fetch(`${this.config.chainUrl}/api/chain/stake`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${this.config.apiKey}`
      },
      body: JSON.stringify({ account, amount })
    });
    if (!response.ok) throw new Error('Staking failed');
    const result = await response.json();
    return result.success === true;
  }

  async getRewards(account: string): Promise<number> {
    // Real rewards API call
    const response = await fetch(`${this.config.chainUrl}/api/chain/rewards?account=${encodeURIComponent(account)}`, {
      method: 'GET',
      headers: { 'Authorization': `Bearer ${this.config.apiKey}` }
    });
    if (!response.ok) throw new Error('Failed to fetch rewards');
    const result = await response.json();
    return result.rewards ?? 0;
  }

  async createToken({ name, symbol, supply, owner, aiSuggest = false }: { name?: string; symbol: string; supply?: number; owner: string; aiSuggest?: boolean }): Promise<any> {
    // Real API call to token factory
    const response = await fetch(`${this.config.tokenFactoryUrl}/create-token`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': this.config.tokenFactoryApiKey
      },
      body: JSON.stringify({ name, symbol, supply, owner, ai_suggest: aiSuggest })
    });
    if (!response.ok) throw new Error('Token creation failed');
    return await response.json();
  }

  async deployChain({ chainName, tokens, owner }: { chainName: string; tokens: string[]; owner: string }): Promise<any> {
    // Real API call to token factory for chain deployment
    const response = await fetch(`${this.config.tokenFactoryUrl}/deploy-chain`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': this.config.tokenFactoryApiKey
      },
      body: JSON.stringify({ chain_name: chainName, tokens, owner })
    });
    if (!response.ok) throw new Error('Chain deployment failed');
    return await response.json();
  }

  async listTokens(): Promise<any[]> {
    const response = await fetch(`${this.config.tokenFactoryUrl}/tokens`, {
      method: 'GET',
      headers: { 'x-api-key': this.config.tokenFactoryApiKey }
    });
    if (!response.ok) throw new Error('Failed to list tokens');
    const result = await response.json();
    return result.tokens ?? [];
  }

  async listChains(): Promise<any[]> {
    const response = await fetch(`${this.config.tokenFactoryUrl}/chains`, {
      method: 'GET',
      headers: { 'x-api-key': this.config.tokenFactoryApiKey }
    });
    if (!response.ok) throw new Error('Failed to list chains');
    const result = await response.json();
    return result.chains ?? [];
  }
}
