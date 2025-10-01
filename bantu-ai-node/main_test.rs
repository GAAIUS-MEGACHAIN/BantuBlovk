#[cfg(test)]
mod tests {
    use super::*;
    use chrono::Utc;

    #[test]
    fn test_mining_and_staking() {
        let node = NodeState::new();
        let miner = "miner1";
        let block = node.mine_block(miner, vec![]).expect("Block should be mined");
        assert!(block.reward > 0);
        assert_eq!(node.balances.lock().unwrap().get(miner).cloned().unwrap_or(0), block.reward);

        // Stake some coins
        let stake_amount = block.reward / 2;
        node.stake(miner, stake_amount).expect("Should be able to stake");
        let staker = node.stakers.lock().unwrap().get(miner).unwrap();
        assert_eq!(staker.staked, stake_amount);

        // Simulate reward accrual
        let old_claim = staker.last_claim;
        let mut stakers = node.stakers.lock().unwrap();
        stakers.get_mut(miner).unwrap().last_claim = old_claim - chrono::Duration::days(365);
        drop(stakers);
        let reward = node.claim_staking_rewards(miner).expect("Should claim rewards");
        // Should be close to 22% APR
        let expected = stake_amount * 22 / 100;
        assert!(reward >= expected - 1 && reward <= expected + 1);
    }

    #[test]
    fn test_halving_schedule() {
        let node = NodeState::new();
        let initial_reward = node.current_block_reward(1);
        let halved_reward = node.current_block_reward(HALVING_INTERVAL_YEARS as u64 * BLOCKS_PER_YEAR + 1);
        assert!(halved_reward < initial_reward);
    }

    #[test]
    fn test_infra_fund_fee() {
        let node = NodeState::new();
        let miner = "miner2";
        let block = node.mine_block(miner, vec![]).expect("Block should be mined");
        let infra_balance = node.infra_fund_balance();
        let expected_fee = INITIAL_BLOCK_REWARD * INFRA_FUND_FEE_BP as u128 / 10_000;
        assert_eq!(infra_balance, expected_fee);
    }
}
