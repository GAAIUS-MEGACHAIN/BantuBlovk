//! RpcClient - Communicates with miner clients
use crate::config::Config;

pub struct RpcClient<'a> {
    config: &'a Config,
}

impl<'a> RpcClient<'a> {
    pub fn new(config: &'a Config) -> Self {
        Self { config }
    }
    pub fn dispatch_job(&self, miner_id: &str, job: &str) {
        // Send job manifest to miner client
    }
    pub fn receive_status(&self, miner_id: &str) -> String {
        // Receive status from miner client
        "OK".to_string()
    }
}
