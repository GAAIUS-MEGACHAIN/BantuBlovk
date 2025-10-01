//! Integration tests for Bantu AI Optimizer
use bantu_ai_optimizer::Optimizer;

#[test]
fn test_optimizer_rl() {
    let mut optimizer = Optimizer::new();
    let throughput = optimizer.optimize_rl(1000);
    // Validate job assignment and throughput
    assert!(throughput > 0);
    assert!(optimizer.job_assignments().len() > 0);
}
