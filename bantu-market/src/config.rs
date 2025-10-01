//! Config - Loads marketplace configuration
pub struct Config {
    pub market_id: String,
    pub chain_url: String,
}

impl Config {
    pub fn load() -> Self {
        // Real config loading logic here
        Self {
            market_id: "market-001".to_string(),
            chain_url: "https://chain.bantublovk.com".to_string(),
        }
    }
}
