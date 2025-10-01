# BANTU Coin API Reference

## Staking
### POST /stake
Stake $BANTU to earn rewards.
- **Request:**
  ```json
  { "address": "0xabc...", "amount": 10000 }
  ```
- **Response:**
  ```json
  { "status": "success", "staked": 10000, "apr": 22 }
  ```

### POST /claim-staking
Claim accrued staking rewards.
- **Request:**
  ```json
  { "address": "0xabc..." }
  ```
- **Response:**
  ```json
  { "status": "success", "claimed": 6.03 }
  ```

## Mining
### POST /mine
Mine a new block and earn $BANTU.
- **Request:**
  ```json
  { "miner": "0xabc..." }
  ```
- **Response:**
  ```json
  { "status": "success", "reward": 50000 }
  ```

## Payments
### POST /pay
Settle payments for compute, dApps, and services.
- **Request:**
  ```json
  { "from": "0xabc...", "to": "0xdef...", "amount": 1000 }
  ```
- **Response:**
  ```json
  { "status": "success", "tx_id": "tx-12345" }
  ```

## Governance
### POST /governance/vote
Vote on proposals.
- **Request:**
  ```json
  { "address": "0xabc...", "proposal": "Increase staking APR", "vote": true }
  ```
- **Response:**
  ```json
  { "status": "success", "result": "passed" }
  ```

## Infra Fund
### GET /infra-fund/balance
View infra fund balance.
- **Response:**
  ```json
  { "infra_fund": 1000000 }
  ```

---
For economics, usage, and integration details, see [bantu-coin-economics.md](./bantu-coin-economics.md).
