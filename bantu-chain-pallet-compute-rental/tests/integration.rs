//! Integration tests for ComputeRental pallet
#[cfg(test)]
mod tests {
    use super::*;
    use crate::types::{RentalState, RentalInfo};

    #[test]
    fn test_rental_info_creation() {
        let info = RentalInfo {
            renter: 1,
            miner: 2,
            price: 1000,
            duration: 3600,
            state: RentalState::Created,
            deposit: 1000,
        };
        assert_eq!(info.state, RentalState::Created);
    }
}
