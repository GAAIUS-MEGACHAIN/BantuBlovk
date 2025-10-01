//! Integration tests for Bantu AI Security
use bantu_ai_sec::AnomalyDetector;

#[test]
fn test_anomaly_detection() {
    let detector = AnomalyDetector::new();
    let score = detector.detect("log_data");
    // Validate anomaly score
    assert!(score >= 0.0);
}
