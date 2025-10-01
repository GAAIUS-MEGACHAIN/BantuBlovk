//! Integration tests for Bantu AI Market
use bantu_ai_market::PricingEngine;

#[test]
fn test_pricing_engine_update() {
    let mut engine = PricingEngine::new();
    engine.update_price(0.01);
    // Validate price undercut
    assert!(engine.current_price() <= 0.01);
}
