"use strict";
// Bantu AI SDK JS - Main Entrypoint
// Provides client for core, chain, bridge APIs, module orchestration, authentication
Object.defineProperty(exports, "__esModule", { value: true });
exports.BantuAiSdk = exports.Config = void 0;
const core_1 = require("./core");
const chain_1 = require("./chain");
const bridge_1 = require("./bridge");
const auth_1 = require("./auth");
const module_1 = require("./module");
const telemetry_1 = require("./telemetry");
var config_1 = require("./config");
Object.defineProperty(exports, "Config", { enumerable: true, get: function () { return config_1.Config; } });
class BantuAiSdk {
    constructor(config) {
        this.config = config;
        this.core = new core_1.CoreClient(config);
        this.chain = new chain_1.ChainClient(config);
        this.bridge = new bridge_1.BridgeClient(config);
        this.auth = new auth_1.AuthClient(config);
        this.module = new module_1.ModuleClient(config);
        this.telemetry = new telemetry_1.Telemetry(config);
    }
}
exports.BantuAiSdk = BantuAiSdk;
