//! DatasetRegistry Pallet
//! On-chain dataset metadata, access control, license, payment rules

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
    trait Store for Module<T: Config> as DatasetRegistry {
        pub Datasets get(fn datasets): map hasher(blake2_128_concat) u64 => Option<DatasetInfo<T::AccountId>>;
        pub NextDatasetId get(fn next_dataset_id): u64;
    }
}

decl_event! {
    pub enum Event<T> where AccountId = <T as frame_system::Config>::AccountId {
        DatasetRegistered(u64, AccountId, Vec<u8>),
        DatasetUpdated(u64, AccountId, Vec<u8>),
        LicenseGranted(u64, AccountId),
        PaymentReceived(u64, AccountId, u128),
    }
}

decl_error! {
    pub enum Error for Module<T: Config> {
        NotFound,
        NotAuthorized,
        AlreadyExists,
        LicenseError,
        PaymentError,
    }
}

decl_module! {
    pub struct Module<T: Config> for enum Call where origin: T::Origin {
        fn deposit_event() = default;

        #[weight = 10_000]
        pub fn register_dataset(origin, metadata: Vec<u8>, license: Vec<u8>) -> dispatch::DispatchResult {
            let owner = ensure_signed(origin)?;
            let dataset_id = Self::next_dataset_id();
            let info = DatasetInfo {
                owner: owner.clone(),
                metadata,
                license,
                payment_received: 0,
            };
            <Datasets<T>>::insert(dataset_id, info);
            <NextDatasetId>::put(dataset_id + 1);
            Self::deposit_event(RawEvent::DatasetRegistered(dataset_id, owner, info.metadata.clone()));
            Ok(())
        }
        // ...other extrinsics: update, grant license, receive payment
    }
}
