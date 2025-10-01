
import React from 'react';
import { render, screen, fireEvent, waitFor, act } from '@testing-library/react';
import '@testing-library/jest-dom/extend-expect';
import App from './App';

// Mock fetch for API endpoints
beforeEach(() => {
  global.fetch = jest.fn((url, options) => {
    if (url === '/api/hardware') {
      return Promise.resolve({
        ok: true,
        json: () => Promise.resolve([
          { id: 1, type: 'GPU', name: 'NVIDIA A100', price: 2.5, status: 'available' },
          { id: 2, type: 'CPU', name: 'AMD EPYC 7742', price: 0.9, status: 'available' }
        ])
      });
    }
    if (url === '/api/rent') {
      return Promise.resolve({
        ok: true,
        json: () => Promise.resolve({ id: 1, type: 'GPU', name: 'NVIDIA A100', price: 2.5, status: 'rented' })
      });
    }
    if (url === '/api/jobs') {
      return Promise.resolve({
        ok: true,
        json: () => Promise.resolve([])
      });
    }
    return Promise.reject('Unknown endpoint');
  }) as any;
});

afterEach(() => {
  jest.resetAllMocks();
});

test('renders hardware listings and allows rental', async () => {
  await act(async () => {
    render(<App />);
  });
  expect(screen.getByText(/BantuBlovk GPU\/CPU Marketplace/i)).toBeInTheDocument();
  await act(async () => {
    await waitFor(() => expect(screen.getByText(/NVIDIA A100/)).toBeInTheDocument());
  });
  fireEvent.click(screen.getByText('Rent'));
  expect(screen.getByText(/Rent Hardware/)).toBeInTheDocument();
  fireEvent.click(screen.getByText('Confirm Rental'));
  await act(async () => {
    await waitFor(() => expect(screen.getByText(/Job Dashboard/)).toBeInTheDocument());
  });
  expect(screen.getByText(/NVIDIA A100/)).toBeInTheDocument();
});

test('shows wallet connect button', async () => {
  await act(async () => {
    render(<App />);
  });
  expect(screen.getByText('Connect Wallet')).toBeInTheDocument();
});

test('shows API & Cloud Connectors section', async () => {
  await act(async () => {
    render(<App />);
  });
  expect(screen.getByText('API & Cloud Connectors')).toBeInTheDocument();
});
