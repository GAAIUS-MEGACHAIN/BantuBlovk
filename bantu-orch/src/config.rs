//! Config - Loads orchestrator configuration
pub struct Config {
    pub orch_id: String,
    pub chain_url: String,
    pub price_oracle_url: String,
}

impl Config {
    pub fn load() -> Self {
        // Real config loading logic here
        Self {
            orch_id: "orch-001".to_string(),
            chain_url: "https://chain.bantublovk.com".to_string(),
            price_oracle_url: "https://oracle.bantublovk.com".to_string(),
        }
    }
}
