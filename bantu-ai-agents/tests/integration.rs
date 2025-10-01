//! Integration tests for Bantu AI Agents
use bantu_ai_agents::Agent;

#[test]
fn test_agent_action_and_dapp_creation() {
    let mut agent = Agent::new("agent1");
    agent.perform_action("train_model");
    let dapp = agent.create_dapp("dapp1");
    // Validate agent state and dApp deployment
    assert_eq!(agent.state(), "active");
    assert!(dapp.is_deployed());
}
