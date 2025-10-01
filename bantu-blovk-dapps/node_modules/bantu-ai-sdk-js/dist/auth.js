"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.AuthClient = void 0;
class AuthClient {
    constructor(config) {
        this.config = config;
    }
    async authenticate(token) {
        // Real authentication API call
        const response = await fetch(`${this.config.coreUrl}/api/auth/validate`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${this.config.apiKey}`
            },
            body: JSON.stringify({ token })
        });
        if (!response.ok)
            throw new Error('Authentication failed');
        const result = await response.json();
        return result.valid === true;
    }
}
exports.AuthClient = AuthClient;
