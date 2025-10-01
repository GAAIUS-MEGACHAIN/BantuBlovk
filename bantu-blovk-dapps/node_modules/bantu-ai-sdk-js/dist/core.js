"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.CoreClient = void 0;
class CoreClient {
    async createToken({ name, symbol, decimals }) {
        // Real API call to create token
        const response = await fetch(`${this.config.coreUrl}/api/token/create`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${this.config.apiKey}`
            },
            body: JSON.stringify({ name, symbol, decimals })
        });
        if (!response.ok)
            throw new Error('Token creation failed');
        const result = await response.json();
        return result.success === true;
    }
    async createDapp({ name, description }) {
        // Real API call to create dApp
        const response = await fetch(`${this.config.coreUrl}/api/dapp/create`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${this.config.apiKey}`
            },
            body: JSON.stringify({ name, description })
        });
        if (!response.ok)
            throw new Error('dApp creation failed');
        const result = await response.json();
        return result.success === true;
    }
    async mintNFT({ name, assetUrl }) {
        // Real API call to mint NFT
        const response = await fetch(`${this.config.coreUrl}/api/nft/mint`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${this.config.apiKey}`
            },
            body: JSON.stringify({ name, assetUrl })
        });
        if (!response.ok)
            throw new Error('NFT minting failed');
        const result = await response.json();
        return result.success === true;
    }
    constructor(config) {
        this.config = config;
    }
    async getModels() {
        // Real API call to model registry
        const response = await fetch(`${this.config.coreUrl}/api/models`, {
            method: 'GET',
            headers: { 'Authorization': `Bearer ${this.config.apiKey}` }
        });
        if (!response.ok)
            throw new Error('Failed to fetch models');
        return await response.json();
    }
    async runInference(model, input) {
        // Real inference API call
        const response = await fetch(`${this.config.coreUrl}/api/inference`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${this.config.apiKey}`
            },
            body: JSON.stringify({ model, input })
        });
        if (!response.ok)
            throw new Error('Inference failed');
        return await response.json();
    }
    async scheduleModel(model, resources) {
        // Real scheduling API call
        const response = await fetch(`${this.config.coreUrl}/api/schedule`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${this.config.apiKey}`
            },
            body: JSON.stringify({ model, resources })
        });
        if (!response.ok)
            throw new Error('Scheduling failed');
        const result = await response.json();
        return result.success === true;
    }
}
exports.CoreClient = CoreClient;
