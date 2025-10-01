# Bantu AI Chain Modules

This directory contains on-chain modules for AI compute accounting, staking, storage incentives, and more.

## Module Contract Example

Each module must expose a `/manifest` endpoint returning JSON:

```
{
  "name": "staking",
  "version": "0.1.0",
  "capabilities": ["stake", "slash", "reward"],
  "inputs": [{"name": "account", "type": "string"}],
  "outputs": [{"name": "reward", "type": "u64"}],
  "resource_requirements": {"cpu": 2, "memory": "8Gi"}
}
```

## CLI Contract
- `module --start`
- `module --status`
- `module --dry-run`

## Logging & Metrics
- Standardized with OpenTelemetry
