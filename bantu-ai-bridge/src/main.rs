//! Bantu AI Bridge - Rust Main Entrypoint
//! Implements cross-chain bridge, oracle layer, relayers, zk proofs

mod bridge;
mod oracle;
mod relayer;
mod zk_proof;
mod connectors;
mod config;
mod error;
mod logging;

use crate::bridge::BridgeEngine;
use crate::oracle::OracleLayer;
use crate::relayer::RelayerManager;
use crate::zk_proof::ZkProofEngine;
use crate::connectors::ConnectorManager;
use crate::config::Config;
use crate::logging::init_logging;

fn main() {
    init_logging();
    let config = Config::load();
    let bridge = BridgeEngine::new(&config);
    let oracle = OracleLayer::new(&config);
    let relayer = RelayerManager::new(&config);
    let zk_proof = ZkProofEngine::new(&config);
    let connectors = ConnectorManager::new(&config);
    bridge.start();
    oracle.start();
    relayer.start();
    zk_proof.start();
}
