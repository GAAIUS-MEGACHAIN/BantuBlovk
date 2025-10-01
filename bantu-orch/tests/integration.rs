//! Integration tests for orchestrator
#[cfg(test)]
mod tests {
    use super::*;
    use crate::scheduler::Scheduler;
    use crate::matcher::Matcher;
    use crate::rpc::RpcClient;
    use crate::monitor::JobMonitor;
    use crate::config::Config;

    #[test]
    fn test_schedule_and_match() {
        let config = Config::load();
        let scheduler = Scheduler::new(&config);
        let matcher = Matcher::new(&config);
        let miners = matcher.match_miners("job-1");
        let selected = scheduler.schedule_job("job-1", &miners);
        assert!(selected.is_some());
    }

    #[test]
    fn test_rpc_dispatch_and_status() {
        let config = Config::load();
        let rpc = RpcClient::new(&config);
        rpc.dispatch_job("miner-123", "job-1");
        let status = rpc.receive_status("miner-123");
        assert_eq!(status, "OK");
    }

    #[test]
    fn test_monitor_price_cap() {
        let config = Config::load();
        let monitor = JobMonitor::new(&config);
        let capped = monitor.enforce_price_cap(10.0, 8.0);
        assert_eq!(capped, 8.0);
    }
}
