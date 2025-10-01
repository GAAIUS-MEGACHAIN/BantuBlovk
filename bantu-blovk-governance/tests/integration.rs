//! Integration tests for governance
#[cfg(test)]
mod tests {
    use super::*;
    use crate::tokenomics::Tokenomics;
    use crate::governance_params::GovernanceParams;
    use crate::upgrade::UpgradeManager;
    use crate::multisig::MultisigManager;
    use crate::proposal::ProposalLifecycle;
    use crate::docs::GovernanceDocs;
    use crate::config::Config;

    #[test]
    fn test_tokenomics_supply() {
        let config = Config::load();
        let tokenomics = Tokenomics::new(&config);
        assert_eq!(tokenomics.get_supply(), 1_000_000_000);
    }

    #[test]
    fn test_governance_params() {
        let config = Config::load();
        let params = GovernanceParams::new(&config);
        assert!(params.set_params("{\"voting_period\": 7}"));
    }

    #[test]
    fn test_upgrade_proposal() {
        let config = Config::load();
        let upgrade = UpgradeManager::new(&config);
        assert!(upgrade.propose_upgrade("v2.0.0"));
    }

    #[test]
    fn test_multisig_keys() {
        let config = Config::load();
        let multisig = MultisigManager::new(&config);
        assert_eq!(multisig.get_keys().len(), 2);
    }

    #[test]
    fn test_proposal_lifecycle() {
        let config = Config::load();
        let proposal = ProposalLifecycle::new(&config);
        assert!(proposal.create_proposal("Upgrade", "Upgrade to v2.0.0"));
        assert!(proposal.vote(1, 0.7));
        assert!(proposal.execute(1));
    }

    #[test]
    fn test_docs() {
        let config = Config::load();
        let docs = GovernanceDocs::new(&config);
        assert!(docs.get_docs().contains("Governance docs"));
    }
}
