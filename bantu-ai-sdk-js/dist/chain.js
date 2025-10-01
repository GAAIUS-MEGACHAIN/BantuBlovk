"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ChainClient = void 0;
class ChainClient {
    async submitProposal({ title, description }) {
        // Real API call to submit governance proposal
        const response = await fetch(`${this.config.chainUrl}/api/governance/proposal`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${this.config.apiKey}`
            },
            body: JSON.stringify({ title, description })
        });
        if (!response.ok)
            throw new Error('Proposal submission failed');
        const result = await response.json();
        return result.success === true;
    }
    constructor(config) {
        this.config = config;
    }
    async getChainState() {
        // Real API call to chain state endpoint
        const response = await fetch(`${this.config.chainUrl}/api/chain/state`, {
            method: 'GET',
            headers: { 'Authorization': `Bearer ${this.config.apiKey}` }
        });
        if (!response.ok)
            throw new Error('Failed to fetch chain state');
        return await response.json();
    }
    async stake(account, amount) {
        // Real staking API call
        const response = await fetch(`${this.config.chainUrl}/api/chain/stake`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${this.config.apiKey}`
            },
            body: JSON.stringify({ account, amount })
        });
        if (!response.ok)
            throw new Error('Staking failed');
        const result = await response.json();
        return result.success === true;
    }
    async getRewards(account) {
        // Real rewards API call
        const response = await fetch(`${this.config.chainUrl}/api/chain/rewards?account=${encodeURIComponent(account)}`, {
            method: 'GET',
            headers: { 'Authorization': `Bearer ${this.config.apiKey}` }
        });
        if (!response.ok)
            throw new Error('Failed to fetch rewards');
        const result = await response.json();
        return result.rewards ?? 0;
    }
}
exports.ChainClient = ChainClient;
