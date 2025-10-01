//! ModuleManifest - Exposes /manifest endpoint for module contract
use crate::config::Config;

pub struct ModuleManifest<'a> {
    config: &'a Config,
}

impl<'a> ModuleManifest<'a> {
    pub fn new(config: &'a Config) -> Self {
        Self { config }
    }
    pub fn get_manifest(&self) -> String {
        // Real manifest logic here
        r#"{
            "name": "trainer",
            "version": "0.1.0",
            "capabilities": ["train", "resume", "checkpoint", "metrics"],
            "inputs": [{"name": "dataset", "type": "uri"}],
            "outputs": [{"name": "model", "type": "uri"}],
            "resource_requirements": {"cpu": 4, "gpu": 1, "memory": "32Gi"}
        }"#.to_string()
    }
}
