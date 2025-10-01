//! MarketplaceError - Central error type for marketplace
#[derive(Debug)]
pub enum MarketplaceError {
    OrderbookError,
    MatcherError,
    ChainError,
    ConfigError,
}
