# BANTU Coin Economics & Usage

## Overview
BANTU ($BANTU) is the native currency and compute unit of the BantuBlovk ecosystem. All coins are mined by the community—no pre-mine, no dev fund, no hidden allocations. BANTU powers all payments, staking, compute rentals, governance, and AI services.

## Monetary Policy
- **Total Supply:** 10,000,000,000,000 (10 Trillion)
- **Distribution:** 100% mined by GPU/CPU miners
- **Mining Mechanism:** Proof-of-GPU (AI compute + mining), hybrid with Proof-of-Stake for finality/security
- **Halving:** Every 4 years (like Bitcoin)
- **Block Reward Start:** 50,000 $BANTU per block, halves every 4 years
- **Emission Schedule:** Transparent, published in genesis config, immutable

## Staking
- **APR:** 22% (annualized)
- **Mechanism:** Stake $BANTU to secure the network and earn rewards
- **Claiming:** Rewards accrue daily, can be claimed at any time
- **Slashing:** Misbehavior or downtime can result in slashing of staked funds

## Infra Fund
- **Fee:** 1% of all transactions and GPU rentals
- **Purpose:** Pays for infrastructure, domains, hosting, bug bounties, and grants
- **Governance:** Community votes on fund usage

## Utility
- **Payments:** All dApps, chain operations, and AI services use $BANTU for settlement
- **Compute Rentals:** Pay for GPU/CPU compute jobs in $BANTU
- **Governance:** Vote on proposals, parameter updates, and infra fund allocation
- **Marketplace:** Rent, buy, and sell compute, datasets, and models using $BANTU

## API Endpoints (Sample)
- `/stake` — Stake $BANTU and start earning rewards
- `/claim-staking` — Claim accrued staking rewards
- `/mine` — Mine new blocks and earn $BANTU
- `/pay` — Settle payments for compute, dApps, and services
- `/governance/vote` — Vote on proposals
- `/infra-fund/balance` — View infra fund balance

## Example Staking Calculation
```
Staked Amount: 10,000 $BANTU
APR: 22%
Yearly Reward: 2,200 $BANTU
Daily Reward: 2,200 / 365 ≈ 6.03 $BANTU
```

## Security & Compliance
- All coins mined, no pre-mine
- KYC for marketplace renters
- Container sandboxing, encrypted volumes
- Licensing checks for AI models

## Developer Notes
- All integration endpoints use $BANTU as the base currency
- Staking, mining, and payments are fully on-chain and auditable
- See `bantu-ai-node/main.rs` for reference implementation

---
For full API specs and integration guides, see the [API Documentation](./api.md).
