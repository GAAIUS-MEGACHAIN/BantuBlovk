# Bantu Oracle

Enterprise-grade Substrate pallet for on-chain price feeds, model/dataset metadata, and external data aggregation.

## Features
- Update price feeds
- Update model/dataset metadata
- Emit events for updates
- Integration tests

## Usage
Add to your Substrate runtime, configure pallet, and use extrinsics to update feeds and metadata.

## File Structure
- src/lib.rs: Pallet entrypoint
- src/types.rs: PriceFeed struct
- src/events.rs: Event definitions
- src/logic.rs: Core extrinsics
- src/error.rs: Error types
- tests/integration.rs: Integration tests
