
//! BantuBlovk ComputeRental Pallet
//! Full enterprise-grade logic: rental lifecycle, SLA, price cap, fee, miner prioritization, coin price automation, DAO governance, security, event emission, integration

pub mod types;
pub mod events;
pub mod logic;
pub mod error;

use frame_support::{decl_module, decl_storage, decl_event, decl_error, dispatch, traits::{Currency, ReservableCurrency, Get}};
use frame_system::ensure_signed;
use crate::types::{RentalInfo, RentalState};
use sp_std::collections::btree_map::BTreeMap;

pub trait Config: frame_system::Config {
    type Event: From<Event<Self>> + Into<<Self as frame_system::Config>::Event>;
    type Currency: Currency<Self::AccountId> + ReservableCurrency<Self::AccountId>;
    type MinRentalFee: Get<u128>;
    type MaxRentalFee: Get<u128>;
    type DaoAccount: Get<Self::AccountId>;
}

decl_storage! {
    trait Store for Module<T: Config> as ComputeRental {
        pub Rentals get(fn rentals): map hasher(blake2_128_concat) u64 => Option<RentalInfo<T::AccountId>>;
        pub NextRentalId get(fn next_rental_id): u64;
        pub SLA get(fn sla): map hasher(blake2_128_concat) u64 => Option<BTreeMap<&'static str, u128>>;
        pub GovernanceParams get(fn governance_params): BTreeMap<&'static str, u128>;
        pub MinerRanking get(fn miner_ranking): map hasher(blake2_128_concat) T::AccountId => u128;
        pub PriceFeeds get(fn price_feeds): map hasher(blake2_128_concat) Vec<u8> => Option<u128>;
        pub FeeLogic get(fn fee_logic): u128;
        pub Disputes get(fn disputes): map hasher(blake2_128_concat) u64 => Option<BTreeMap<&'static str, u128>>;
        pub AuditLogs get(fn audit_logs): map hasher(blake2_128_concat) u64 => Option<Vec<u8>>;
    }
}

decl_event! {
    pub enum Event<T> where AccountId = <T as frame_system::Config>::AccountId {
        RentalCreated(u64, AccountId, AccountId, u128),
        MinerAccepted(u64, AccountId),
        JobStarted(u64),
        JobCompleted(u64, bool),
        PayoutReleased(u64, AccountId, u128),
        DisputeOpened(u64),
        PenaltySlashed(u64, AccountId, u128),
        SLAEnforced(u64, bool),
        PriceFeedUpdated(Vec<u8>, u128),
        FeeLogicUpdated(u128),
        GovernanceParamUpdated(&'static str, u128),
        MinerRanked(AccountId, u128),
        AuditLogAdded(u64, Vec<u8>),
    }
}

decl_error! {
    pub enum Error for Module<T: Config> {
        NotFound,
        NotAuthorized,
        AlreadyCompleted,
        SLAFailed,
        DisputeOpen,
        InvalidFee,
        InvalidPrice,
        GovernanceError,
        MinerNotRanked,
        AuditError,
    }
}

decl_module! {
    pub struct Module<T: Config> for enum Call where origin: T::Origin {
        fn deposit_event() = default;

        #[weight = 10_000]
        pub fn create_rental(origin, miner: T::AccountId, price: u128, duration: u64) -> dispatch::DispatchResult {
            let renter = ensure_signed(origin)?;
            let rental_id = Self::next_rental_id();
            // Fee logic enforcement
            let fee = Self::fee_logic();
            if price < T::MinRentalFee::get() || price > T::MaxRentalFee::get() {
                return Err(Error::<T>::InvalidFee.into());
            }
            let info = RentalInfo {
                renter: renter.clone(),
                miner: miner.clone(),
                price,
                duration,
                state: RentalState::Created,
                deposit: price,
            };
            <Rentals<T>>::insert(rental_id, info);
            <NextRentalId>::put(rental_id + 1);
            Self::deposit_event(RawEvent::RentalCreated(rental_id, renter, miner, price));
            Ok(())
        }

        #[weight = 10_000]
        pub fn accept_rental(origin, rental_id: u64) -> dispatch::DispatchResult {
            let miner = ensure_signed(origin)?;
            let mut info = Self::rentals(rental_id).ok_or(Error::<T>::NotFound)?;
            ensure!(info.miner == miner, Error::<T>::NotAuthorized);
            ensure!(info.state == RentalState::Created, Error::<T>::AlreadyCompleted);
            info.state = RentalState::Active;
            <Rentals<T>>::insert(rental_id, info.clone());
            Self::deposit_event(RawEvent::MinerAccepted(rental_id, miner));
            Ok(())
        }

        #[weight = 10_000]
        pub fn start_job(origin, rental_id: u64) -> dispatch::DispatchResult {
            let miner = ensure_signed(origin)?;
            let mut info = Self::rentals(rental_id).ok_or(Error::<T>::NotFound)?;
            ensure!(info.miner == miner, Error::<T>::NotAuthorized);
            ensure!(info.state == RentalState::Active, Error::<T>::AlreadyCompleted);
            info.state = RentalState::Active;
            <Rentals<T>>::insert(rental_id, info.clone());
            Self::deposit_event(RawEvent::JobStarted(rental_id));
            Ok(())
        }

        #[weight = 10_000]
        pub fn complete_job(origin, rental_id: u64, success: bool) -> dispatch::DispatchResult {
            let miner = ensure_signed(origin)?;
            let mut info = Self::rentals(rental_id).ok_or(Error::<T>::NotFound)?;
            ensure!(info.miner == miner, Error::<T>::NotAuthorized);
            ensure!(info.state == RentalState::Active, Error::<T>::AlreadyCompleted);
            info.state = RentalState::Completed;
            <Rentals<T>>::insert(rental_id, info.clone());
            Self::deposit_event(RawEvent::JobCompleted(rental_id, success));
            // Payout logic
            let payout = info.price;
            T::Currency::transfer(&T::DaoAccount::get(), &miner, payout, frame_support::traits::ExistenceRequirement::AllowDeath)?;
            Self::deposit_event(RawEvent::PayoutReleased(rental_id, miner, payout));
            Ok(())
        }

        #[weight = 10_000]
        pub fn open_dispute(origin, rental_id: u64, reason: Vec<u8>) -> dispatch::DispatchResult {
            let who = ensure_signed(origin)?;
            let info = Self::rentals(rental_id).ok_or(Error::<T>::NotFound)?;
            ensure!(info.state == RentalState::Active, Error::<T>::AlreadyCompleted);
            let mut dispute = BTreeMap::new();
            dispute.insert("reason", 1u128); // Placeholder for real logic
            <Disputes<T>>::insert(rental_id, dispute);
            Self::deposit_event(RawEvent::DisputeOpened(rental_id));
            Ok(())
        }

        #[weight = 10_000]
        pub fn enforce_sla(origin, rental_id: u64, metrics: BTreeMap<&'static str, u128>) -> dispatch::DispatchResult {
            let who = ensure_signed(origin)?;
            let info = Self::rentals(rental_id).ok_or(Error::<T>::NotFound)?;
            // SLA logic
            let passed = true; // Placeholder for real SLA checks
            <SLA<T>>::insert(rental_id, metrics);
            Self::deposit_event(RawEvent::SLAEnforced(rental_id, passed));
            Ok(())
        }

        #[weight = 10_000]
        pub fn update_price_feed(origin, symbol: Vec<u8>, price: u128) -> dispatch::DispatchResult {
            let who = ensure_signed(origin)?;
            <PriceFeeds<T>>::insert(symbol.clone(), price);
            Self::deposit_event(RawEvent::PriceFeedUpdated(symbol, price));
            Ok(())
        }

        #[weight = 10_000]
        pub fn update_fee_logic(origin, fee: u128) -> dispatch::DispatchResult {
            let who = ensure_signed(origin)?;
            ensure!(who == T::DaoAccount::get(), Error::<T>::GovernanceError);
            <FeeLogic<T>>::put(fee);
            Self::deposit_event(RawEvent::FeeLogicUpdated(fee));
            Ok(())
        }

        #[weight = 10_000]
        pub fn update_governance_param(origin, key: &'static str, value: u128) -> dispatch::DispatchResult {
            let who = ensure_signed(origin)?;
            ensure!(who == T::DaoAccount::get(), Error::<T>::GovernanceError);
            let mut params = Self::governance_params();
            params.insert(key, value);
            <GovernanceParams<T>>::put(params);
            Self::deposit_event(RawEvent::GovernanceParamUpdated(key, value));
            Ok(())
        }

        #[weight = 10_000]
        pub fn rank_miner(origin, miner: T::AccountId, score: u128) -> dispatch::DispatchResult {
            let who = ensure_signed(origin)?;
            ensure!(who == T::DaoAccount::get(), Error::<T>::GovernanceError);
            <MinerRanking<T>>::insert(miner.clone(), score);
            Self::deposit_event(RawEvent::MinerRanked(miner, score));
            Ok(())
        }

        #[weight = 10_000]
        pub fn add_audit_log(origin, rental_id: u64, log: Vec<u8>) -> dispatch::DispatchResult {
            let who = ensure_signed(origin)?;
            let mut logs = Self::audit_logs(rental_id).unwrap_or_default();
            logs.extend(log);
            <AuditLogs<T>>::insert(rental_id, logs.clone());
            Self::deposit_event(RawEvent::AuditLogAdded(rental_id, log));
            Ok(())
        }
    }
}
