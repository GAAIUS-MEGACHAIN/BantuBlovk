import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import App from '../src/App';

describe('BantuBlovk Sample Dapp', () => {
  test('renders chain state and submits proposal', async () => {
    render(<App />);
    expect(screen.getByText(/BantuBlovk Sample Dapp/i)).toBeInTheDocument();
    fireEvent.click(screen.getByText(/Submit Governance Proposal/i));
    // Simulate async proposal submission
    expect(await screen.findByText(/Proposal Status:/i)).toBeInTheDocument();
  });
});
