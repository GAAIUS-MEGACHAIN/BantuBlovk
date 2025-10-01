//! Config - Loads configuration for chain node
pub struct Config {
    pub db_url: String,
    pub rpc_port: u16,
}

impl Config {
    pub fn load() -> Self {
        // Real config loading logic here
        Self {
            db_url: "postgres://bantu:secret@localhost/bantu_chain".to_string(),
            rpc_port: 9944,
        }
    }
}
