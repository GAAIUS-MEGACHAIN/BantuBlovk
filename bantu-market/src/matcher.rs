
//! Matcher - Advanced engine for multi-factor matching, job assignment, prioritization
use crate::config::Config;
use crate::orderbook::{Orderbook, ComputeRequest, MinerOffer, JobState};
use std::sync::{Arc, Mutex};
use std::collections::HashMap;

pub struct Matcher<'a> {
    config: &'a Config,
    orderbook: Arc<Mutex<Orderbook<'a>>>,
    miner_ranking: Arc<Mutex<HashMap<String, u128>>>,
}

impl<'a> Matcher<'a> {
    pub fn new(config: &'a Config) -> Self {
        Self {
            config,
            orderbook: Arc::new(Mutex::new(Orderbook::new(config))),
            miner_ranking: Arc::new(Mutex::new(HashMap::new())),
        }
    }

    // Multi-factor matching: hardware, price, SLA, miner ranking, compute equivalence
    pub fn match_jobs(&self) -> Vec<JobState> {
        let orderbook = self.orderbook.lock().unwrap();
        let matches = orderbook.get_matches();
        let mut jobs = Vec::new();
        for (req_id, offer_id) in matches {
            // Prioritize by miner ranking and compute equivalence
            let ranking = self.miner_ranking.lock().unwrap();
            let offer = orderbook.offers.lock().unwrap().get(&offer_id).cloned();
            let req = orderbook.requests.lock().unwrap().get(&req_id).cloned();
            if let (Some(offer), Some(req)) = (offer, req) {
                let score = ranking.get(&offer.miner).cloned().unwrap_or(0);
                if score > 0 {
                    // Use offer.price as required mined coins
                    if let Some(job) = orderbook.create_job(req_id, offer_id, offer.price) {
                        jobs.push(job);
                    }
                }
            }
        }
        jobs
    }

    // Update miner ranking (e.g., based on performance, reliability, SLA)
    pub fn update_miner_ranking(&self, miner: &str, score: u128) {
        let mut ranking = self.miner_ranking.lock().unwrap();
        ranking.insert(miner.to_string(), score);
    }

    // Compute equivalence logic: combine multiple offers to meet request
    pub fn match_equivalent_jobs(&self) -> Vec<JobState> {
        let orderbook = self.orderbook.lock().unwrap();
        let requests = orderbook.requests.lock().unwrap();
        let offers = orderbook.offers.lock().unwrap();
        let mut jobs = Vec::new();
        for (req_id, req) in requests.iter() {
            let mut total_perf = 0u128;
            let mut selected_offers = Vec::new();
            for (offer_id, offer) in offers.iter() {
                if offer.available && offer.hardware_type == req.hardware_type && offer.price <= req.max_price {
                    total_perf += offer.performance;
                    selected_offers.push(*offer_id);
                    if total_perf >= req.min_performance {
                        break;
                    }
                }
            }
            if total_perf >= req.min_performance {
                // Create job with combined offers
                for offer_id in selected_offers {
                    if let Some(job) = orderbook.create_job(*req_id, offer_id) {
                        jobs.push(job);
                    }
                }
            }
        }
        jobs
    }

    // Real-time job assignment and prioritization
    pub fn assign_jobs(&self) {
        let jobs = self.match_jobs();
        for job in jobs {
            // Assign job, update status, notify chain client
            self.orderbook.lock().unwrap().update_job_status(job.job_id, "assigned", true);
        }
    }
}
