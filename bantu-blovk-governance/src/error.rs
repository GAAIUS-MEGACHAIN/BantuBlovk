//! GovernanceError - Central error type for governance
#[derive(Debug)]
pub enum GovernanceError {
    TokenomicsError,
    ParamsError,
    UpgradeError,
    MultisigError,
    ProposalError,
    DocsError,
    ConfigError,
}
