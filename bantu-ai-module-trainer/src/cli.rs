//! CLI - Handles module CLI commands: --start, --status, --dry-run
use crate::config::Config;
use crate::manifest::ModuleManifest;
use crate::trainer::Trainer;
use crate::checkpoint::CheckpointManager;
use crate::metrics::Metrics;

pub struct Cli<'a> {
    config: &'a Config,
    manifest: &'a ModuleManifest<'a>,
    trainer: &'a Trainer<'a>,
    checkpoint: &'a CheckpointManager<'a>,
    metrics: &'a Metrics<'a>,
}

impl<'a> Cli<'a> {
    pub fn new(config: &'a Config, manifest: &'a ModuleManifest, trainer: &'a Trainer, checkpoint: &'a CheckpointManager, metrics: &'a Metrics) -> Self {
        Self { config, manifest, trainer, checkpoint, metrics }
    }
    pub fn run(&self) {
        // Real CLI logic here
        // Parse args, call manifest, train, checkpoint, metrics
    }
}
