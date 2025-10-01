//! Integration tests for ModelRegistry pallet
#[cfg(test)]
mod tests {
    use super::*;
    use crate::types::ModelInfo;

    #[test]
    fn test_model_info_creation() {
        let info = ModelInfo {
            owner: 1,
            metadata: b"model-v1".to_vec(),
            checkpoint: b"ipfs://Qm123...".to_vec(),
            nft_minted: false,
        };
        assert!(!info.nft_minted);
    }
}
