//! Scheduler - Schedules jobs to miners, handles auto-switch
use crate::config::Config;

pub struct Scheduler<'a> {
    config: &'a Config,
}

impl<'a> Scheduler<'a> {
    pub fn new(config: &'a Config) -> Self {
        Self { config }
    }
    pub fn schedule_job(&self, job: &str, miners: &[String]) -> Option<String> {
        // Match job to best miner, return miner ID
        miners.get(0).cloned()
    }
}
