//! Integration tests for Bantu AI NFT
use bantu_ai_nft::ModelNFT;

#[test]
fn test_model_nft_mint() {
    let mut nft = ModelNFT::new("modelA");
    nft.mint();
    // Validate NFT registry
    assert!(nft.is_registered());
}
