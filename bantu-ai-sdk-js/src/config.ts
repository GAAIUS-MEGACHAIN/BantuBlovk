// Config - Loads configuration for SDK
export class Config {
  coreUrl: string;
  chainUrl: string;
  bridgeUrl: string;
  apiKey: string;
  tokenFactoryUrl: string;
  tokenFactoryApiKey: string;
  constructor(
    coreUrl: string,
    chainUrl: string,
    bridgeUrl: string,
    apiKey: string,
    tokenFactoryUrl: string,
    tokenFactoryApiKey: string
  ) {
    this.coreUrl = coreUrl;
    this.chainUrl = chainUrl;
    this.bridgeUrl = bridgeUrl;
    this.apiKey = apiKey;
    this.tokenFactoryUrl = tokenFactoryUrl;
    this.tokenFactoryApiKey = tokenFactoryApiKey;
  }
}
