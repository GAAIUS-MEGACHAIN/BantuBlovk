//! Checkpoint manager stub for integration tests
pub struct CheckpointManager {
    pub state: String,
}

impl CheckpointManager {
    pub fn new() -> Self {
        Self { state: "checkpointed".to_string() }
    }
}
