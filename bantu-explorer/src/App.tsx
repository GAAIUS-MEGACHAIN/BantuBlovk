import React, { useEffect, useState } from 'react';

function App() {
  const [chainState, setChainState] = useState<any>(null);
  const [models, setModels] = useState<any[]>([]);
  const [datasets, setDatasets] = useState<any[]>([]);
  const [computeRentals, setComputeRentals] = useState<any[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    // Fetch chain state
    fetch('/api/chain/state')
      .then(res => res.json())
      .then(setChainState)
      .catch(e => setError('Failed to fetch chain state'));
    // Fetch models
    fetch('/api/models')
      .then(res => res.json())
      .then(setModels)
      .catch(e => setError('Failed to fetch models'));
    // Fetch datasets
    fetch('/api/datasets')
      .then(res => res.json())
      .then(setDatasets)
      .catch(e => setError('Failed to fetch datasets'));
    // Fetch compute rentals
    fetch('/api/compute/rentals')
      .then(res => res.json())
      .then(setComputeRentals)
      .catch(e => setError('Failed to fetch compute rentals'));
  }, []);

  return (
    <div>
      <h1>Bantu Explorer</h1>
      {error && <p style={{ color: 'red' }}>{error}</p>}
      <section>
        <h2>Chain State</h2>
        <pre>{chainState ? JSON.stringify(chainState, null, 2) : 'Loading...'}</pre>
      </section>
      <section>
        <h2>Model Registry</h2>
        <ul>
          {models.length > 0 ? models.map((m, i) => (
            <li key={i}>{m.name || m.id || JSON.stringify(m)}</li>
          )) : <li>Loading...</li>}
        </ul>
      </section>
      <section>
        <h2>Dataset Registry</h2>
        <ul>
          {datasets.length > 0 ? datasets.map((d, i) => (
            <li key={i}>{d.name || d.id || JSON.stringify(d)}</li>
          )) : <li>Loading...</li>}
        </ul>
      </section>
      <section>
        <h2>Compute Rental Dashboard</h2>
        <ul>
          {computeRentals.length > 0 ? computeRentals.map((r, i) => (
            <li key={i}>{r.jobId || r.id || JSON.stringify(r)}</li>
          )) : <li>Loading...</li>}
        </ul>
      </section>
    </div>
  );
}

export default App;
