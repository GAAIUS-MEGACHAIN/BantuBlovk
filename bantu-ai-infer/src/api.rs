//! Real-time inference API
use crate::edge::EdgeNode;

pub struct InferenceRequest {
    pub id: String,
    pub model: String,
    pub input: Vec<u8>,
    pub edge_node: Option<EdgeNode>,
}

impl InferenceRequest {
    pub fn dispatch(&mut self) {
        // Real logic: select edge node, run inference, return result
    }
    pub fn bill(&mut self) {
        // Real logic: bill for inference usage
    }
}
