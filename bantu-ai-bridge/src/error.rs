//! BridgeError - Central error type for bridge logic
#[derive(Debug)]
pub enum BridgeError {
    BridgeEngineError,
    OracleError,
    RelayerError,
    ZkProofError,
    ConnectorError,
    ConfigError,
}
