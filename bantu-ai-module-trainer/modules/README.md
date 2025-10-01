# Bantu AI Module Trainer - Modules

This directory contains specialized AI trainer modules for orchestration, training, checkpointing, and metrics.

## Module Contract Example

Each module must expose a `/manifest` endpoint returning JSON:

```
{
  "name": "trainer",
  "version": "0.1.0",
  "capabilities": ["train", "resume", "checkpoint", "metrics"],
  "inputs": [{"name": "dataset", "type": "uri"}],
  "outputs": [{"name": "model", "type": "uri"}],
  "resource_requirements": {"cpu": 4, "gpu": 1, "memory": "32Gi"}
}
```

## CLI Contract
- `module --start`
- `module --status`
- `module --dry-run`

## Logging & Metrics
- Standardized with OpenTelemetry
- Pluggable storage: S3/IPFS/Arweave
