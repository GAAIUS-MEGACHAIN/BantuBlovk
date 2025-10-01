# Bantu AI Core Modules

This directory contains plug-in AI modules for orchestration, training, inference, and more.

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

## Checkpoint Format & Storage
- Pluggable backends: S3/IPFS/Arweave
