import React from 'react';
import { render, screen } from '@testing-library/react';
import App from '../src/App';

describe('Bantu Explorer', () => {
  beforeEach(() => {
    // Mock fetch for all endpoints
    global.fetch = jest.fn((url) => {
      if (url === '/api/chain/state') {
        return Promise.resolve({ ok: true, json: () => Promise.resolve({ block: 123, validators: ['alice', 'bob'] }) });
      }
      if (url === '/api/models') {
        return Promise.resolve({ ok: true, json: () => Promise.resolve([{ id: 'model1', name: 'GPT-4' }]) });
      }
      if (url === '/api/datasets') {
        return Promise.resolve({ ok: true, json: () => Promise.resolve([{ id: 'ds1', name: 'ImageNet' }]) });
      }
      if (url === '/api/compute/rentals') {
        return Promise.resolve({ ok: true, json: () => Promise.resolve([{ jobId: 'job1', status: 'active' }]) });
      }
      return Promise.reject(new Error('Unknown endpoint'));
    }) as any;
  });

  afterEach(() => {
    jest.resetAllMocks();
  });

  it('renders main heading', async () => {
    render(<App />);
    expect(await screen.findByText('Bantu Explorer')).toBeInTheDocument();
  });

  it('renders chain state', async () => {
    render(<App />);
    expect(await screen.findByText(/block/)).toBeInTheDocument();
    expect(await screen.findByText(/alice/)).toBeInTheDocument();
    expect(await screen.findByText(/bob/)).toBeInTheDocument();
  });

  it('renders model registry', async () => {
    render(<App />);
    expect(await screen.findByText('GPT-4')).toBeInTheDocument();
  });

  it('renders dataset registry', async () => {
    render(<App />);
    expect(await screen.findByText('ImageNet')).toBeInTheDocument();
  });

  it('renders compute rental dashboard', async () => {
    render(<App />);
    expect(await screen.findByText('job1')).toBeInTheDocument();
    expect(await screen.findByText('active')).toBeInTheDocument();
  });
});
