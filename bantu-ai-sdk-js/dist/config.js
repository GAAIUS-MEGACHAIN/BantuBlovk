"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Config = void 0;
// Config - Loads configuration for SDK
class Config {
    constructor(coreUrl, chainUrl, bridgeUrl, apiKey) {
        this.coreUrl = coreUrl;
        this.chainUrl = chainUrl;
        this.bridgeUrl = bridgeUrl;
        this.apiKey = apiKey;
    }
}
exports.Config = Config;
