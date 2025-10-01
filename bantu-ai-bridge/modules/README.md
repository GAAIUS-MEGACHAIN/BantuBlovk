# Bantu AI Bridge Modules

This directory contains bridge/oracle modules for token/message bridging, relayers, zk proofs, and more.

## Module Contract Example

Each module must expose a `/manifest` endpoint returning JSON:

```
{
  "name": "relayer",
  "version": "0.1.0",
  "capabilities": ["relay", "verify", "bridge"],
  "inputs": [{"name": "event", "type": "bytes"}],
  "outputs": [{"name": "status", "type": "string"}],
  "resource_requirements": {"cpu": 2, "memory": "8Gi"}
}
```

## CLI Contract
- `module --start`
- `module --status`
- `module --dry-run`

## Logging & Metrics
- Standardized with OpenTelemetry
