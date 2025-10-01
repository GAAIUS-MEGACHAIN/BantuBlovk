//! Config - Loads miner configuration
pub struct Config {
    pub miner_id: String,
    pub pool_url: String,
    pub availability: String,
}

impl Config {
    pub fn load() -> Self {
        // Real config loading logic here
        Self {
            miner_id: "miner-123".to_string(),
            pool_url: "https://pool.bantublovk.com".to_string(),
            availability: "always".to_string(),
        }
    }
}
