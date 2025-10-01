//! CoreError - Central error type for core logic
#[derive(Debug)]
pub enum CoreError {
    AuthError,
    ModelError,
    ConnectorError,
    ContractError,
    ConfigError,
}
