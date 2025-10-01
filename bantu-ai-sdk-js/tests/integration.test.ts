// Integration tests for Bantu AI SDK JS
import { BantuAiSdk } from '../src/index';
import { Config } from '../src/config';

describe('BantuAiSdk', () => {
  const config = new Config('http://localhost:8080', 'http://localhost:9944', 'http://localhost:9090', 'test-key');
  const sdk = new BantuAiSdk(config);

  beforeEach(() => {
    global.fetch = jest.fn((url, opts) => {
      if (url.includes('/api/models')) {
        return Promise.resolve({ ok: true, json: () => Promise.resolve([{ id: 'model1', name: 'GPT-4' }]) });
      }
      if (url.includes('/api/chain/state')) {
        return Promise.resolve({ ok: true, json: () => Promise.resolve({ block: 123, validators: ['alice', 'bob'] }) });
      }
      if (url.includes('/api/bridge/transfer-token')) {
        return Promise.resolve({ ok: true, json: () => Promise.resolve({ success: true }) });
      }
      if (url.includes('/api/auth/validate')) {
        return Promise.resolve({ ok: true, json: () => Promise.resolve({ valid: true }) });
      }
      if (url.includes('/api/modules/') && url.includes('/manifest')) {
        return Promise.resolve({ ok: true, json: () => Promise.resolve({ manifest: 'trainer-manifest' }) });
      }
      return Promise.reject(new Error('Unknown endpoint'));
    }) as any;
  });

  afterEach(() => {
    jest.resetAllMocks();
  });

  it('should get models from core', async () => {
    const models = await sdk.core.getModels();
    expect(Array.isArray(models)).toBe(true);
    expect(models[0].name).toBe('GPT-4');
  });

  it('should get chain state', async () => {
    const state = await sdk.chain.getChainState();
    expect(typeof state).toBe('object');
    expect(state.block).toBe(123);
    expect(state.validators).toContain('alice');
    expect(state.validators).toContain('bob');
  });

  it('should transfer token via bridge', async () => {
    const result = await sdk.bridge.transferToken('chainA', 'chainB', 100);
    expect(result).toBe(true);
  });

  it('should authenticate', async () => {
    const result = await sdk.auth.authenticate('token');
    expect(result).toBe(true);
  });

  it('should get module manifest', async () => {
    const manifest = await sdk.module.getManifest('trainer');
    expect(typeof manifest).toBe('object');
    expect(manifest.manifest).toBe('trainer-manifest');
  });
});
