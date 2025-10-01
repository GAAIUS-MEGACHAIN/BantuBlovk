import React from 'react';
import { BantuAiSdk, Config } from 'bantu-ai-sdk-js';

export default function App() {
  // Example dapp logic: connect, query chain, submit proposal
  const [chainState, setChainState] = React.useState(null);
  const [proposalStatus, setProposalStatus] = React.useState('');

  React.useEffect(() => {
    async function fetchChainState() {
  const sdk = new BantuAiSdk(new Config('https://core.bantublovk.com', 'https://chain.bantublovk.com', 'https://bridge.bantublovk.com', 'API_KEY'));
  const state = await sdk.chain.getChainState();
  setChainState(state);
    }
    fetchChainState();
  }, []);

  async function submitProposal() {
    const sdk = new BantuAiSdk(new Config('https://core.bantublovk.com', 'https://chain.bantublovk.com', 'https://bridge.bantublovk.com', 'API_KEY'));
    // Assume submitProposal is a method on chain client (add if missing)
    if (typeof sdk.chain.submitProposal === 'function') {
      const result = await sdk.chain.submitProposal({ title: 'Upgrade', description: 'Upgrade to v2.0.0' });
      setProposalStatus(result ? 'Submitted' : 'Failed');
    } else {
      setProposalStatus('Proposal submission not implemented');
    }
  }

  return (
    <div>
      <h1>BantuBlovk Sample Dapp</h1>
      <div>Chain State: {JSON.stringify(chainState)}</div>
      <button onClick={submitProposal}>Submit Governance Proposal</button>
      <div>Proposal Status: {proposalStatus}</div>
    </div>
  );
}
