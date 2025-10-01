//! ModelRegistry Pallet
//! On-chain model metadata, provenance, NFT minting, checkpoint pointers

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
    trait Store for Module<T: Config> as ModelRegistry {
        pub Models get(fn models): map hasher(blake2_128_concat) u64 => Option<ModelInfo<T::AccountId>>;
        pub NextModelId get(fn next_model_id): u64;
    }
}

decl_event! {
    pub enum Event<T> where AccountId = <T as frame_system::Config>::AccountId {
        ModelRegistered(u64, AccountId, Vec<u8>),
        ModelUpdated(u64, AccountId, Vec<u8>),
        ModelNFTMinted(u64, AccountId),
    }
}

decl_error! {
    pub enum Error for Module<T: Config> {
        NotFound,
        NotAuthorized,
        AlreadyExists,
        NFTMintError,
    }
}

decl_module! {
    pub struct Module<T: Config> for enum Call where origin: T::Origin {
        fn deposit_event() = default;

        #[weight = 10_000]
        pub fn register_model(origin, metadata: Vec<u8>, checkpoint: Vec<u8>) -> dispatch::DispatchResult {
            let owner = ensure_signed(origin)?;
            let model_id = Self::next_model_id();
            let info = ModelInfo {
                owner: owner.clone(),
                metadata,
                checkpoint,
                nft_minted: false,
            };
            <Models<T>>::insert(model_id, info);
            <NextModelId>::put(model_id + 1);
            Self::deposit_event(RawEvent::ModelRegistered(model_id, owner, info.metadata.clone()));
            Ok(())
        }
        // ...other extrinsics: update, mint NFT
    }
}
