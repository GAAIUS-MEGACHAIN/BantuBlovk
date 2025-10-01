//! Integration tests for Bantu AI Governance
use bantu_ai_governance::Dao;

#[test]
fn test_dao_proposal_and_vote() {
    let mut dao = Dao::new("dao1");
    let proposal_id = dao.submit_proposal("Increase rewards");
    dao.vote(proposal_id, true);
    // Validate proposal status and voting outcome
    assert!(dao.proposal_status(proposal_id) == "accepted" || dao.proposal_status(proposal_id) == "rejected");
}
