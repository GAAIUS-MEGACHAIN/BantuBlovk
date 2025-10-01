//! Config - Loads configuration, resource specs
pub struct Config {
    pub db_url: String,
    pub api_port: u16,
}

pub struct ResourceSpec {
    pub cpu: u32,
    pub gpu: u32,
    pub memory: String,
}

impl Config {
    pub fn load() -> Self {
        // Real config loading logic here
        Self {
            db_url: "postgres://bantu:secret@localhost/bantu_core".to_string(),
            api_port: 8080,
        }
    }
}
