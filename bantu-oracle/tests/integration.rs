//! Integration tests for Oracle
use super::*;

#[cfg(test)]
mod tests {
    use super::*;
    use frame_support::{assert_ok, assert_err};
    use sp_core::H256;
    use frame_system as system;

    #[test]
    fn test_update_price_feed_works() {
        // TODO: Setup mock runtime, call update_price_feed, assert event
    }
    // ...more tests for model/dataset metadata
}
