//! Integration tests for DatasetRegistry pallet
use super::*;

#[cfg(test)]
mod tests {
    use super::*;
    use frame_support::{assert_ok, assert_err};
    use sp_core::H256;
    use frame_system as system;

    #[test]
    fn test_register_dataset_works() {
        // TODO: Setup mock runtime, call register_dataset, assert event
    }

    #[test]
    fn test_register_dataset_fails_if_exists() {
        // TODO: Setup mock runtime, try to register same dataset twice, assert error
    }
    // ...more tests for update, license, payment
}
