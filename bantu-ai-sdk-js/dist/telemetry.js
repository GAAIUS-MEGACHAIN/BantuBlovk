"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Telemetry = void 0;
class Telemetry {
    constructor(config) {
        this.config = config;
    }
    async recordMetric(name, value) {
        // Real metrics API call
        await fetch(`${this.config.coreUrl}/api/telemetry/metric`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${this.config.apiKey}`
            },
            body: JSON.stringify({ name, value })
        });
    }
    async trace(event) {
        // Real tracing API call
        await fetch(`${this.config.coreUrl}/api/telemetry/trace`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${this.config.apiKey}`
            },
            body: JSON.stringify({ event })
        });
    }
}
exports.Telemetry = Telemetry;
