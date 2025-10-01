//! Matcher - Matches jobs to miners based on hardware, price, SLA
use crate::config::Config;

pub struct Matcher<'a> {
    config: &'a Config,
}

impl<'a> Matcher<'a> {
    pub fn new(config: &'a Config) -> Self {
        Self { config }
    }
    pub fn match_miners(&self, job: &str) -> Vec<String> {
        // Return list of eligible miner IDs
        vec!["miner-123".to_string()]
    }
}
