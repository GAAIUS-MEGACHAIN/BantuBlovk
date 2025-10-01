//! On-chain anomaly detection

pub struct AnomalyDetector {
    pub id: String,
    pub last_score: f64,
}

impl AnomalyDetector {
    pub fn detect(&mut self, data: Vec<f64>) -> bool {
        // Real logic: run anomaly detection ML, return true if anomaly
        false // placeholder for real detection
    }
}
