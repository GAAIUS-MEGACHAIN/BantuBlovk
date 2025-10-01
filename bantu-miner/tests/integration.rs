//! Integration tests for miner client
#[cfg(test)]
mod tests {
    use super::*;
    use crate::hardware::HardwareProfile;
    use crate::checkpoint::CheckpointManager;
    use crate::container::ContainerRunner;
    use crate::rpc::RpcClient;
    use crate::telemetry::Telemetry;
    use crate::config::Config;

    #[test]
    fn test_hardware_attestation() {
        let hw = HardwareProfile::detect();
        hw.attest();
        assert_eq!(hw.vendor, "NVIDIA");
    }

    #[test]
    fn test_checkpoint_resume() {
        let cp = CheckpointManager::new();
        cp.checkpoint();
        cp.resume();
    }

    #[test]
    fn test_container_run_cleanup() {
        let cr = ContainerRunner::new();
        cr.run_job("image", "gpu:1");
        cr.cleanup();
    }

    #[test]
    fn test_rpc_status() {
        let config = Config::load();
        let rpc = RpcClient::new(&config);
        rpc.report_status("OK");
    }

    #[test]
    fn test_telemetry_stream() {
        let telemetry = Telemetry::new();
        telemetry.stream_metrics();
        telemetry.log_proof();
    }
}
