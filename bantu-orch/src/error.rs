//! OrchestratorError - Central error type for orchestrator
#[derive(Debug)]
pub enum OrchestratorError {
    SchedulerError,
    MatcherError,
    RpcError,
    MonitorError,
    ConfigError,
}
