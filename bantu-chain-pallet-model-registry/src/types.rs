//! Types for ModelRegistry
use codec::{Encode, Decode};
use sp_std::vec::Vec;
use sp_runtime::RuntimeDebug;

#[derive(Encode, Decode, Clone, PartialEq, Eq, RuntimeDebug)]
pub struct ModelInfo<AccountId> {
    pub owner: AccountId,
    pub metadata: Vec<u8>,
    pub checkpoint: Vec<u8>,
    pub nft_minted: bool,
}
