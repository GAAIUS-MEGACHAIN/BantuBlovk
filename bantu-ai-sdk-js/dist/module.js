"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ModuleClient = void 0;
class ModuleClient {
    constructor(config) {
        this.config = config;
    }
    async getManifest(moduleName) {
        // Real manifest fetch from orchestrator
        const response = await fetch(`${this.config.coreUrl}/api/modules/${encodeURIComponent(moduleName)}/manifest`, {
            method: 'GET',
            headers: { 'Authorization': `Bearer ${this.config.apiKey}` }
        });
        if (!response.ok)
            throw new Error('Failed to fetch module manifest');
        return await response.json();
    }
    async startModule(moduleName) {
        // Real module start API call
        const response = await fetch(`${this.config.coreUrl}/api/modules/${encodeURIComponent(moduleName)}/start`, {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${this.config.apiKey}`
            }
        });
        if (!response.ok)
            throw new Error('Module start failed');
        const result = await response.json();
        return result.success === true;
    }
    async getStatus(moduleName) {
        // Real status fetch from orchestrator
        const response = await fetch(`${this.config.coreUrl}/api/modules/${encodeURIComponent(moduleName)}/status`, {
            method: 'GET',
            headers: { 'Authorization': `Bearer ${this.config.apiKey}` }
        });
        if (!response.ok)
            throw new Error('Failed to fetch module status');
        const result = await response.json();
        return result.status ?? 'unknown';
    }
}
exports.ModuleClient = ModuleClient;
