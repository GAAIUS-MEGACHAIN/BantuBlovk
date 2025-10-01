//! Types for ComputeRental
use codec::{Encode, Decode};
use sp_std::vec::Vec;
use sp_runtime::RuntimeDebug;

#[derive(Encode, Decode, Clone, PartialEq, Eq, RuntimeDebug)]
pub enum RentalState {
    Created,
    Active,
    Completed,
    Disputed,
    Cancelled,
}

#[derive(Encode, Decode, Clone, PartialEq, Eq, RuntimeDebug)]
pub struct RentalInfo<AccountId> {
    pub renter: AccountId,
    pub miner: AccountId,
    pub price: u128,
    pub duration: u64,
    pub state: RentalState,
    pub deposit: u128,
}
