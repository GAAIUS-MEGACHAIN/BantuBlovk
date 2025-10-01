//! Integration tests for Bantu AI Privacy
use bantu_ai_privacy::ZkML;

#[test]
fn test_zkml_proof() {
    let zkml = ZkML::new("modelA");
    let proof = zkml.run_proof("input_data");
    // Validate proof validity
    assert!(proof.is_valid());
}
