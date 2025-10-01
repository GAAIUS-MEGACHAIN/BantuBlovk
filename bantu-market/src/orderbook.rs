    mined_coins: Arc<Mutex<f64>>, // Track mined coin supply for jobs

//! Orderbook - Advanced management for compute requests, miner offers, job state, hardware metadata
use crate::config::Config;
use std::sync::{Arc, Mutex};
use std::collections::{HashMap, HashSet};
use std::time::{Instant, Duration};

#[derive(Clone, Debug)]
pub struct ComputeRequest {
    pub id: u64,
    pub user: String,
    pub hardware_type: String,
    pub min_performance: u128,
    pub max_price: f64,
    pub duration: u64,
    pub created_at: Instant,
    pub metadata: HashMap<String, String>,
}

#[derive(Clone, Debug)]
pub struct MinerOffer {
    pub id: u64,
    pub miner: String,
    pub hardware_type: String,
    pub performance: u128,
    pub price: f64,
    pub available: bool,
    pub metadata: HashMap<String, String>,
}

#[derive(Clone, Debug)]
pub struct JobState {
    pub job_id: u64,
    pub request_id: u64,
    pub offer_id: u64,
    pub status: String,
    pub started_at: Option<Instant>,
    pub completed_at: Option<Instant>,
    pub sla_passed: bool,
    pub audit_log: Vec<String>,
}

pub struct Orderbook<'a> {
    config: &'a Config,
    requests: Arc<Mutex<HashMap<u64, ComputeRequest>>>,
    offers: Arc<Mutex<HashMap<u64, MinerOffer>>>,
    jobs: Arc<Mutex<HashMap<u64, JobState>>>,
    hardware_metadata: Arc<Mutex<HashMap<String, HashMap<String, String>>>>,
    user_jobs: Arc<Mutex<HashMap<String, HashSet<u64>>>>,
}

impl<'a> Orderbook<'a> {
    pub fn new(config: &'a Config) -> Self {
        Self {
            config,
            requests: Arc::new(Mutex::new(HashMap::new())),
            offers: Arc::new(Mutex::new(HashMap::new())),
            jobs: Arc::new(Mutex::new(HashMap::new())),
            hardware_metadata: Arc::new(Mutex::new(HashMap::new())),
            user_jobs: Arc::new(Mutex::new(HashMap::new())),
            mined_coins: Arc::new(Mutex::new(0.0)),
        }
    }

    // Add a compute request to the orderbook
    pub fn add_request(&self, req: ComputeRequest) {
        let mut requests = self.requests.lock().unwrap();
        requests.insert(req.id, req.clone());
        let mut user_jobs = self.user_jobs.lock().unwrap();
        user_jobs.entry(req.user.clone()).or_insert_with(HashSet::new).insert(req.id);
    }

    // Add a miner offer to the orderbook
    pub fn add_offer(&self, offer: MinerOffer) {
        let mut offers = self.offers.lock().unwrap();
        offers.insert(offer.id, offer.clone());
        let mut hw_meta = self.hardware_metadata.lock().unwrap();
        hw_meta.entry(offer.hardware_type.clone()).or_insert_with(HashMap::new).insert(offer.miner.clone(), offer.metadata.clone());
    }

    // Get all matches (request, offer) pairs based on hardware, price, SLA, ranking
    pub fn get_matches(&self) -> Vec<(u64, u64)> {
        let requests = self.requests.lock().unwrap();
        let offers = self.offers.lock().unwrap();
        let mut matches = Vec::new();
        for (req_id, req) in requests.iter() {
            for (offer_id, offer) in offers.iter() {
                if offer.available
                    && offer.hardware_type == req.hardware_type
                    && offer.performance >= req.min_performance
                    && offer.price <= req.max_price
                {
                    matches.push((*req_id, *offer_id));
                }
            }
        }
        matches
    }

    // Create a job from a matched request and offer
    pub fn create_job(&self, req_id: u64, offer_id: u64, required_coins: f64) -> Option<JobState> {
        let mut mined = self.mined_coins.lock().unwrap();
        if *mined < required_coins {
            return None; // Not enough mined coins to pay for job
        }
        *mined -= required_coins;
        let requests = self.requests.lock().unwrap();
        let offers = self.offers.lock().unwrap();
        if let (Some(req), Some(offer)) = (requests.get(&req_id), offers.get(&offer_id)) {
            let job_id = Instant::now().elapsed().as_nanos() as u64;
            let job = JobState {
                job_id,
                request_id: req_id,
                offer_id: offer_id,
                status: "active".to_string(),
                started_at: Some(Instant::now()),
                completed_at: None,
                sla_passed: false,
                audit_log: vec![],
            };
            self.jobs.lock().unwrap().insert(job_id, job.clone());
            Some(job)
        } else {
            None
        }
    }

    // Update job status
    pub fn update_job_status(&self, job_id: u64, status: &str, sla_passed: bool) {
        let mut jobs = self.jobs.lock().unwrap();
        if let Some(job) = jobs.get_mut(&job_id) {
            job.status = status.to_string();
            job.completed_at = Some(Instant::now());
            job.sla_passed = sla_passed;
        }
    }

    // Add audit log to job
    pub fn add_audit_log(&self, job_id: u64, log: &str) {
        let mut jobs = self.jobs.lock().unwrap();
        if let Some(job) = jobs.get_mut(&job_id) {
            job.audit_log.push(log.to_string());
        }
    }

    // Get jobs for a user
    pub fn get_user_jobs(&self, user: &str) -> Vec<JobState> {
        let user_jobs = self.user_jobs.lock().unwrap();
        let jobs = self.jobs.lock().unwrap();
        if let Some(job_ids) = user_jobs.get(user) {
            job_ids.iter().filter_map(|id| jobs.get(id).cloned()).collect()
        } else {
            vec![]
        }
    }

    // Remove completed jobs
    pub fn cleanup_completed_jobs(&self) {
        let mut jobs = self.jobs.lock().unwrap();
        jobs.retain(|_, job| job.status != "completed");
    }
}
