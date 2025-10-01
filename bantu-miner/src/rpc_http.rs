//! RpcHttp - HTTP endpoints for orchestrator control
use crate::config::Config;
use crate::checkpoint::CheckpointManager;
use crate::container::ContainerRunner;
use crate::hardware::HardwareProfile;
use crate::telemetry::Telemetry;
use std::sync::Arc;

pub struct RpcHttp<'a> {
    config: &'a Config,
    checkpoint: Arc<CheckpointManager>,
    container: Arc<ContainerRunner>,
    hardware: Arc<HardwareProfile>,
    telemetry: Arc<Telemetry>,
}

impl<'a> RpcHttp<'a> {
    pub fn new(config: &'a Config,
               checkpoint: Arc<CheckpointManager>,
               container: Arc<ContainerRunner>,
               hardware: Arc<HardwareProfile>,
               telemetry: Arc<Telemetry>) -> Self {
        Self { config, checkpoint, container, hardware, telemetry }
    }
    pub fn start_server(&self) {
        // Start HTTP server (e.g., with tiny-http or warp)
        // Endpoints:
        // POST /job/start - checkpoint, run container job
        // POST /job/finish - cleanup, resume mining
        // GET /hardware - return hardware profile
        // GET /telemetry - return metrics/logs
    }
}
