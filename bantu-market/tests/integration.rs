//! Integration tests for marketplace
#[cfg(test)]
mod tests {
    use super::*;
    use crate::orderbook::Orderbook;
    use crate::matcher::Matcher;
    use crate::chain::ChainClient;
    use crate::config::Config;

    #[test]
    fn test_orderbook_add_and_match() {
        let config = Config::load();
        let orderbook = Orderbook::new(&config);
        orderbook.add_request("job-1");
        orderbook.add_offer("miner-123");
        let matches = orderbook.get_matches();
        assert!(!matches.is_empty());
    }

    #[test]
    fn test_matcher_match_jobs() {
        let config = Config::load();
        let orderbook = Orderbook::new(&config);
        let matcher = Matcher::new(&config);
        let matches = matcher.match_jobs(&orderbook);
        assert!(!matches.is_empty());
    }

    #[test]
    fn test_chain_post_deal() {
        let config = Config::load();
        let chain = ChainClient::new(&config);
        chain.post_deal("job-1", "miner-123");
    }
}
