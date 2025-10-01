# BantuBlovk Miner Client

Robust, enterprise-grade miner client for BantuBlovk. Enforces no-ASIC, supports CPU/GPU mining, auto-switches to compute jobs, checkpoints, and resumes mining.

## Features
- Hardware attestation (TPM-backed)
- Mining and compute job auto-switch
- Containerized job execution (GPU pass-through)
- Checkpoint/resume mining state
- Telemetry and proof-of-compute
- RPC for job dispatch and status
- Configurable availability windows

## Structure
- `src/`: Main miner logic
- `pkg/`: Library exports
- `tests/`: Integration tests

## Security & Governance
- No ASIC support
- Hardware attestation required
- Slashing for misreporting
- Audit-ready code

## License
MIT
