//! Types for DatasetRegistry
use codec::{Encode, Decode};
use sp_std::vec::Vec;
use sp_runtime::RuntimeDebug;

#[derive(Encode, Decode, Clone, PartialEq, Eq, RuntimeDebug)]
pub struct DatasetInfo<AccountId> {
    pub owner: AccountId,
    pub metadata: Vec<u8>,
    pub license: Vec<u8>,
    pub payment_received: u128,
}
