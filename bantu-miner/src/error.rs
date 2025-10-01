//! MinerError - Central error type for miner client
#[derive(Debug)]
pub enum MinerError {
    HardwareError,
    CheckpointError,
    ContainerError,
    RpcError,
    TelemetryError,
    ConfigError,
}
