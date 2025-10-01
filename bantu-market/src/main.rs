//! BantuBlovk Marketplace
//! Orderbook for compute requests and miner offers, matches jobs, posts deals to chain/orchestrator

mod orderbook;
mod matcher;
mod chain;
mod config;
mod error;
mod logging;

use crate::orderbook::Orderbook;
use crate::matcher::Matcher;
use crate::chain::ChainClient;
use crate::config::Config;
use crate::logging::init_logging;


use std::sync::{Arc, Mutex};
use std::collections::HashMap;
use std::thread;
use std::time::{Duration, Instant};
use std::net::TcpListener;
use std::io::{Read, Write};
use serde_json::json;

fn main() {
    init_logging();
    let config = Config::load();
    let orderbook = Arc::new(Mutex::new(Orderbook::new(&config)));
    let matcher = Arc::new(Mutex::new(Matcher::new(&config)));
    let chain = Arc::new(Mutex::new(ChainClient::new(&config)));

    // In-memory state for jobs, hardware, miners, fees, governance
    let hardware_list: Arc<Mutex<HashMap<u64, HashMap<String, String>>>> = Arc::new(Mutex::new(HashMap::new()));
    let job_list: Arc<Mutex<HashMap<u64, HashMap<String, String>>>> = Arc::new(Mutex::new(HashMap::new()));
    let miner_ranking: Arc<Mutex<HashMap<String, u128>>> = Arc::new(Mutex::new(HashMap::new()));
    let fee_logic: Arc<Mutex<f64>> = Arc::new(Mutex::new(0.3)); // Default 0.3%

    // REST API server (simple TCP for demonstration, replace with actix or warp for real deployment)
    let listener = TcpListener::bind("127.0.0.1:8080").expect("Failed to bind API port");
    println!("Marketplace backend listening on 127.0.0.1:8080");

    for stream in listener.incoming() {
        let mut stream = stream.expect("Failed to accept connection");
        let mut buffer = [0; 4096];
        let bytes_read = stream.read(&mut buffer).unwrap_or(0);
        let request = String::from_utf8_lossy(&buffer[..bytes_read]);

        // Parse HTTP method and path
        let (method, path) = parse_http_request(&request);

        // Route API endpoints
        let response = match (method.as_str(), path.as_str()) {
            ("GET", "/api/hardware") => {
                let hw = hardware_list.lock().unwrap();
                json!(hw.clone()).to_string()
            },
            ("POST", "/api/rent") => {
                // Parse rental request, update job_list, call smart contract
                let job_id = Instant::now().elapsed().as_nanos() as u64;
                let mut jobs = job_list.lock().unwrap();
                jobs.insert(job_id, HashMap::new());
                // Call chain.post_deal (simulate)
                chain.lock().unwrap().post_deal("job", "miner");
                json!({"id": job_id, "status": "rented"}).to_string()
            },
            ("GET", "/api/jobs") => {
                let jobs = job_list.lock().unwrap();
                json!(jobs.clone()).to_string()
            },
            ("GET", "/api/coin-price") => {
                // Simulate coin price logic
                let price = 0.09 + *fee_logic.lock().unwrap() * 0.3;
                json!({"price": price}).to_string()
            },
            ("POST", "/api/set-fee") => {
                // Parse fee update, update fee_logic
                *fee_logic.lock().unwrap() = 0.25; // Simulate update
                json!({"fee": 0.25}).to_string()
            },
            _ => json!({"error": "Unknown endpoint"}).to_string(),
        };

        // Write HTTP response
        let http_response = format!(
            "HTTP/1.1 200 OK\r\nContent-Type: application/json\r\nContent-Length: {}\r\n\r\n{}",
            response.len(), response
        );
        stream.write_all(http_response.as_bytes()).unwrap();
    }
}

fn parse_http_request(request: &str) -> (String, String) {
    let mut lines = request.lines();
    if let Some(first_line) = lines.next() {
        let parts: Vec<&str> = first_line.split_whitespace().collect();
        if parts.len() >= 2 {
            return (parts[0].to_string(), parts[1].to_string());
        }
    }
    ("GET".to_string(), "/".to_string())
}
