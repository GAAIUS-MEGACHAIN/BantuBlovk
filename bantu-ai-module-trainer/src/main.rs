//! Bantu AI Module Trainer - Main Entrypoint
//! Implements manifest endpoint, training, checkpointing, metrics, CLI

mod manifest;
mod trainer;
mod checkpoint;
mod metrics;
mod cli;
mod config;
mod error;
mod logging;

use crate::manifest::ModuleManifest;
use crate::trainer::Trainer;
use crate::checkpoint::CheckpointManager;
use crate::metrics::Metrics;
use crate::cli::Cli;
use crate::config::Config;
use crate::logging::init_logging;

fn main() {
    init_logging();
    let config = Config::load();
    let manifest = ModuleManifest::new(&config);
    let trainer = Trainer::new(&config);
    let checkpoint = CheckpointManager::new(&config);
    let metrics = Metrics::new(&config);
    let cli = Cli::new(&config, &manifest, &trainer, &checkpoint, &metrics);
    cli.run();
}
