//! Bantu AI Core - Rust Main Entrypoint
//! Implements core runtime, model orchestration, authentication, connectors

mod orchestrator;
mod api;
mod auth;
mod connectors;
mod smart_contract;
mod telemetry;
mod config;
mod error;
mod logging;

use crate::api::start_api_server;
use crate::orchestrator::ModelOrchestrator;
use crate::auth::AuthManager;
use crate::connectors::ConnectorManager;
use crate::smart_contract::ContractEngine;
use crate::telemetry::Telemetry;
use crate::config::Config;
use crate::logging::init_logging;

fn main() {
    init_logging();
    let config = Config::load();
    let telemetry = Telemetry::new(&config);
    let auth = AuthManager::new(&config);
    let orchestrator = ModelOrchestrator::new(&config, &auth, &telemetry);
    let connectors = ConnectorManager::new(&config);
    let contract_engine = ContractEngine::new(&config);
    start_api_server(orchestrator, auth, connectors, contract_engine, telemetry);
}
