//! Integration tests for Bantu AI Quantum
use bantu_ai_quantum::QuantumCrypto;

#[test]
fn test_quantum_crypto_encrypt() {
    let crypto = QuantumCrypto::new();
    let encrypted = crypto.encrypt("data");
    // Validate encrypted output
    assert!(encrypted.len() > 0);
}
