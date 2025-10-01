//! RpcClient - Listens for job dispatches, reports status
use crate::config::Config;

pub struct RpcClient<'a> {
    config: &'a Config,
}

impl<'a> RpcClient<'a> {
    pub fn new(config: &'a Config) -> Self {
        Self { config }
    }
    pub fn listen(&self) {
        // Listen for mining/compute job RPCs
    }
    pub fn report_status(&self, status: &str) {
        // Report status to orchestrator
    }
}
