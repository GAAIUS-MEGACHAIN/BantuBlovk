
//! ChainClient - Robust smart contract interaction: deal posting, payment, dispute, audit logging
use crate::config::Config;
use std::sync::{Arc, Mutex};
use std::collections::HashMap;
use std::time::Instant;

#[derive(Clone, Debug)]
pub struct Deal {
    pub deal_id: u64,
    pub request: String,
    pub offer: String,
    pub price: f64,
    pub status: String,
    pub created_at: Instant,
    pub events: Vec<String>,
    pub audit_log: Vec<String>,
}

pub struct ChainClient<'a> {
    config: &'a Config,
    deals: Arc<Mutex<HashMap<u64, Deal>>>,
    payments: Arc<Mutex<HashMap<u64, f64>>>,
    mined_coins: Arc<Mutex<f64>>, // Track mined coin supply
    disputes: Arc<Mutex<HashMap<u64, String>>>,
    audit_logs: Arc<Mutex<HashMap<u64, Vec<String>>>>,
}

impl<'a> ChainClient<'a> {
    pub fn new(config: &'a Config) -> Self {
        Self {
            config,
            deals: Arc::new(Mutex::new(HashMap::new())),
            payments: Arc::new(Mutex::new(HashMap::new())),
            disputes: Arc::new(Mutex::new(HashMap::new())),
            audit_logs: Arc::new(Mutex::new(HashMap::new())),
            mined_coins: Arc::new(Mutex::new(0.0)), // Start with zero mined coins
        }
    }

    // Post matched deal to chain (simulate smart contract call)
    pub fn post_deal(&self, request: &str, offer: &str) -> u64 {
        let deal_id = Instant::now().elapsed().as_nanos() as u64;
        let deal = Deal {
            deal_id,
            request: request.to_string(),
            offer: offer.to_string(),
            price: 0.1, // Simulate price
            status: "posted".to_string(),
            created_at: Instant::now(),
            events: vec!["DealPosted".to_string()],
            audit_log: vec![],
        };
        self.deals.lock().unwrap().insert(deal_id, deal.clone());
        self.add_audit_log(deal_id, "Deal posted to chain");
        deal_id
    }

    // Payment logic (simulate smart contract transfer, only allow mined coins)
    pub fn process_payment(&self, deal_id: u64, amount: f64) -> bool {
        let mut mined = self.mined_coins.lock().unwrap();
        if *mined < amount {
            self.add_audit_log(deal_id, "Payment rejected: insufficient mined coins");
            return false;
        }
        *mined -= amount;
        let mut payments = self.payments.lock().unwrap();
        payments.insert(deal_id, amount);
        self.add_audit_log(deal_id, &format!("Payment processed: {}", amount));
        true
    }
    // Simulate mining coins (called by miner client when block is mined)
    pub fn mine_coins(&self, amount: f64) {
        let mut mined = self.mined_coins.lock().unwrap();
        *mined += amount;
    }

    // Dispute logic (simulate smart contract dispute)
    pub fn open_dispute(&self, deal_id: u64, reason: &str) -> bool {
        let mut disputes = self.disputes.lock().unwrap();
        disputes.insert(deal_id, reason.to_string());
        self.add_audit_log(deal_id, &format!("Dispute opened: {}", reason));
        true
    }

    // Audit logging
    pub fn add_audit_log(&self, deal_id: u64, log: &str) {
        let mut logs = self.audit_logs.lock().unwrap();
        logs.entry(deal_id).or_insert_with(Vec::new).push(log.to_string());
    }

    // Event handling (simulate smart contract events)
    pub fn emit_event(&self, deal_id: u64, event: &str) {
        let mut deals = self.deals.lock().unwrap();
        if let Some(deal) = deals.get_mut(&deal_id) {
            deal.events.push(event.to_string());
            self.add_audit_log(deal_id, &format!("Event emitted: {}", event));
        }
    }

    // Error management
    pub fn handle_error(&self, deal_id: u64, error: &str) {
        self.add_audit_log(deal_id, &format!("Error: {}", error));
    }

    // Get deal status
    pub fn get_deal_status(&self, deal_id: u64) -> Option<String> {
        let deals = self.deals.lock().unwrap();
        deals.get(&deal_id).map(|d| d.status.clone())
    }

    // Get audit log for a deal
    pub fn get_audit_log(&self, deal_id: u64) -> Vec<String> {
        self.audit_logs.lock().unwrap().get(&deal_id).cloned().unwrap_or_default()
    }
}
