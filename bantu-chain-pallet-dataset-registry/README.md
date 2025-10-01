# Bantu Dataset Registry Pallet

Enterprise-grade Substrate pallet for on-chain dataset metadata, access control, licensing, and payment rules. 

## Features
- Register datasets with metadata and license
- Grant/revoke access licenses
- Enforce payment rules
- Emit events for registration, update, license, payment
- Integration tests

## Usage
Add to your Substrate runtime, configure pallet, and use extrinsics to manage datasets.

## File Structure
- src/lib.rs: Pallet entrypoint
- src/types.rs: DatasetInfo struct
- src/events.rs: Event definitions
- src/logic.rs: Core extrinsics
- src/error.rs: Error types
- tests/integration.rs: Integration tests
