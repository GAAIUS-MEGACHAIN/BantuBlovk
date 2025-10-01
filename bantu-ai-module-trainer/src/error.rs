//! ModuleError - Central error type for module trainer
#[derive(Debug)]
pub enum ModuleError {
    ManifestError,
    TrainerError,
    CheckpointError,
    MetricsError,
    CliError,
    ConfigError,
}
