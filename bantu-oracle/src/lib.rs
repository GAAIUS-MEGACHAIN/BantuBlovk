//! Bantu Oracle
//! On-chain data feeds, aggregation, update extrinsics

pub mod types;
pub mod events;
pub mod logic;
pub mod error;

use frame_support::{decl_module, decl_storage, decl_event, decl_error, dispatch};
use frame_system::ensure_signed;

pub trait Config: frame_system::Config {
    type Event: From<Event<Self>> + Into<<Self as frame_system::Config>::Event>;
}

decl_storage! {
    trait Store for Module<T: Config> as Oracle {
        pub PriceFeeds get(fn price_feeds): map hasher(blake2_128_concat) Vec<u8> => Option<u128>;
        pub ModelMetadata get(fn model_metadata): map hasher(blake2_128_concat) Vec<u8> => Option<Vec<u8>>;
        pub DatasetMetadata get(fn dataset_metadata): map hasher(blake2_128_concat) Vec<u8> => Option<Vec<u8>>;
    }
}

decl_event! {
    pub enum Event<T> where AccountId = <T as frame_system::Config>::AccountId {
        PriceFeedUpdated(Vec<u8>, u128),
        ModelMetadataUpdated(Vec<u8>, Vec<u8>),
        DatasetMetadataUpdated(Vec<u8>, Vec<u8>),
    }
}

decl_error! {
    pub enum Error for Module<T: Config> {
        NotFound,
        NotAuthorized,
        UpdateError,
    }
}

decl_module! {
    pub struct Module<T: Config> for enum Call where origin: T::Origin {
        fn deposit_event() = default;

        #[weight = 10_000]
        pub fn update_price_feed(origin, symbol: Vec<u8>, price: u128) -> dispatch::DispatchResult {
            let who = ensure_signed(origin)?;
            <PriceFeeds>::insert(symbol.clone(), price);
            Self::deposit_event(RawEvent::PriceFeedUpdated(symbol, price));
            Ok(())
        }
        // ...other extrinsics for model/dataset metadata
    }
}
