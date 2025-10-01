//! Integration tests for Bantu AI Stake
use bantu_ai_stake::HardwareStake;

#[test]
fn test_hardware_stake() {
    let mut stake = HardwareStake::new("gpu1");
    stake.stake();
    // Validate staked status
    assert!(stake.is_staked());
}
