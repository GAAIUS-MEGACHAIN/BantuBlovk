//! Types for Oracle
use codec::{Encode, Decode};
use sp_std::vec::Vec;
use sp_runtime::RuntimeDebug;

#[derive(Encode, Decode, Clone, PartialEq, Eq, RuntimeDebug)]
pub struct PriceFeed {
    pub symbol: Vec<u8>,
    pub price: u128,
}
