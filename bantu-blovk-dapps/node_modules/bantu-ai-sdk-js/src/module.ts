// ModuleClient - Orchestrates AI modules
import { Config } from './config';

export class ModuleClient {
  config: Config;
  constructor(config: Config) {
    this.config = config;
  }
  async getManifest(moduleName: string): Promise<any> {
    // Real manifest fetch from orchestrator
    const response = await fetch(`${this.config.coreUrl}/api/modules/${encodeURIComponent(moduleName)}/manifest`, {
      method: 'GET',
      headers: { 'Authorization': `Bearer ${this.config.apiKey}` }
    });
    if (!response.ok) throw new Error('Failed to fetch module manifest');
    return await response.json();
  }

  async startModule(moduleName: string): Promise<boolean> {
    // Real module start API call
    const response = await fetch(`${this.config.coreUrl}/api/modules/${encodeURIComponent(moduleName)}/start`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${this.config.apiKey}`
      }
    });
    if (!response.ok) throw new Error('Module start failed');
    const result = await response.json();
    return result.success === true;
  }

  async getStatus(moduleName: string): Promise<string> {
    // Real status fetch from orchestrator
    const response = await fetch(`${this.config.coreUrl}/api/modules/${encodeURIComponent(moduleName)}/status`, {
      method: 'GET',
      headers: { 'Authorization': `Bearer ${this.config.apiKey}` }
    });
    if (!response.ok) throw new Error('Failed to fetch module status');
    const result = await response.json();
    return result.status ?? 'unknown';
  }
}
