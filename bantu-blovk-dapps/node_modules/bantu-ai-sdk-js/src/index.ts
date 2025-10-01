// Bantu AI SDK JS - Main Entrypoint
// Provides client for core, chain, bridge APIs, module orchestration, authentication

import { CoreClient } from './core';
import { ChainClient } from './chain';
import { BridgeClient } from './bridge';
import { AuthClient } from './auth';
import { ModuleClient } from './module';
import { Telemetry } from './telemetry';
import { Config } from './config';

export { Config } from './config';
export class BantuAiSdk {
  core: CoreClient;
  chain: ChainClient;
  bridge: BridgeClient;
  auth: AuthClient;
  module: ModuleClient;
  telemetry: Telemetry;
  config: Config;

  constructor(config: Config) {
    this.config = config;
    this.core = new CoreClient(config);
    this.chain = new ChainClient(config);
    this.bridge = new BridgeClient(config);
    this.auth = new AuthClient(config);
    this.module = new ModuleClient(config);
    this.telemetry = new Telemetry(config);
  }
}
