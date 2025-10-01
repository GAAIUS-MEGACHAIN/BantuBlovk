"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.BridgeClient = void 0;
class BridgeClient {
    constructor(config) {
        this.config = config;
    }
    async transferToken(fromChain, toChain, amount) {
        // Real token transfer API call
        const response = await fetch(`${this.config.bridgeUrl}/api/bridge/transfer-token`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${this.config.apiKey}`
            },
            body: JSON.stringify({ fromChain, toChain, amount })
        });
        if (!response.ok)
            throw new Error('Token transfer failed');
        const result = await response.json();
        return result.success === true;
    }
    async transferMessage(fromChain, toChain, message) {
        // Real message transfer API call
        const response = await fetch(`${this.config.bridgeUrl}/api/bridge/transfer-message`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${this.config.apiKey}`
            },
            body: JSON.stringify({ fromChain, toChain, message })
        });
        if (!response.ok)
            throw new Error('Message transfer failed');
        const result = await response.json();
        return result.success === true;
    }
}
exports.BridgeClient = BridgeClient;
