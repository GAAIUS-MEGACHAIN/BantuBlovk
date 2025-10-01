//! Explorer - Indexes blocks, transactions, exposes REST API for chain data
use crate::chain_state::ChainState;
use crate::config::Config;

pub struct Explorer<'a> {
    config: &'a Config,
    chain_state: &'a ChainState,
}

impl<'a> Explorer<'a> {
    pub fn new(config: &'a Config, chain_state: &'a ChainState) -> Self {
        Self { config, chain_state }
    }
    pub fn start(&self) {
        // Real explorer logic here
    }
}
