//! BantuBlovk Orchestrator
//! Schedules compute jobs, matches miners, manages job lifecycle, enforces price cap

mod scheduler;
mod matcher;
mod rpc;
mod monitor;
mod config;
mod error;
mod logging;

use crate::scheduler::Scheduler;
use crate::matcher::Matcher;
use crate::rpc::RpcClient;
use crate::monitor::JobMonitor;
use crate::config::Config;
use crate::logging::init_logging;

fn main() {
    init_logging();
    let config = Config::load();
    let scheduler = Scheduler::new(&config);
    let matcher = Matcher::new(&config);
    let rpc = RpcClient::new(&config);
    let monitor = JobMonitor::new(&config);
    // Main loop: accept job requests, match miners, dispatch jobs, monitor, enforce price cap
}
