//! ChainError - Central error type for chain logic
#[derive(Debug)]
pub enum ChainError {
    ConsensusError,
    StateError,
    RpcError,
    ExplorerError,
    IndexerError,
    AiComputeError,
    StakingError,
    IncentiveError,
    ConfigError,
}
