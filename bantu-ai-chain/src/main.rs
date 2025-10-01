//! Bantu AI Chain - Rust Main Entrypoint
//! Implements blockchain node, consensus, chain state, RPCs, explorer, staking, incentives

mod consensus;
mod chain_state;
mod rpc;
mod explorer;
mod indexer;
mod ai_compute;
mod staking;
mod incentives;
mod config;
mod error;
mod logging;

use crate::consensus::ConsensusEngine;
use crate::chain_state::ChainState;
use crate::rpc::RpcServer;
use crate::explorer::Explorer;
use crate::indexer::Indexer;
use crate::ai_compute::AiComputeAccounting;
use crate::staking::StakingModule;
use crate::incentives::StorageIncentives;
use crate::config::Config;
use crate::logging::init_logging;

fn main() {
    init_logging();
    let config = Config::load();
    let chain_state = ChainState::new(&config);
    let consensus = ConsensusEngine::new(&config, &chain_state);
    let rpc = RpcServer::new(&config, &chain_state);
    let explorer = Explorer::new(&config, &chain_state);
    let indexer = Indexer::new(&config, &chain_state);
    let ai_compute = AiComputeAccounting::new(&config, &chain_state);
    let staking = StakingModule::new(&config, &chain_state);
    let incentives = StorageIncentives::new(&config, &chain_state);
    rpc.start();
    explorer.start();
    indexer.start();
    consensus.run();
}
