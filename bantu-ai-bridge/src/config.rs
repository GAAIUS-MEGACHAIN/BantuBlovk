//! Config - Loads configuration for bridge node
pub struct Config {
    pub db_url: String,
    pub api_port: u16,
}

impl Config {
    pub fn load() -> Self {
        // Real config loading logic here
        Self {
            db_url: "postgres://bantu:secret@localhost/bantu_bridge".to_string(),
            api_port: 9090,
        }
    }
}
