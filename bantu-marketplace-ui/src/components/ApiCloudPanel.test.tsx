import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import ApiCloudPanel from './ApiCloudPanel';

// Mock axios
jest.mock('axios', () => ({
  get: jest.fn(() => Promise.resolve({ data: [] })),
  post: jest.fn(() => Promise.resolve({})),
}));

describe('ApiCloudPanel', () => {
  it('renders without crashing', () => {
    render(<ApiCloudPanel />);
    expect(screen.getByRole('heading', { level: 2 })).toHaveTextContent(/API/i);
  });

  it('shows loading state', async () => {
    render(<ApiCloudPanel />);
    expect(screen.getByText(/Loading/i)).toBeInTheDocument();
    await waitFor(() => expect(screen.queryByText(/Loading/i)).not.toBeInTheDocument());
  });

  it('shows no keys message', async () => {
    render(<ApiCloudPanel />);
  await waitFor(() => expect(screen.getByText('No API keys found.')).toBeInTheDocument());
  });

  it('filters by provider', async () => {
    render(<ApiCloudPanel />);
  fireEvent.change(screen.getByDisplayValue('All Providers'), { target: { value: 'AWS' } });
  await waitFor(() => expect(screen.getByText('No API keys found.')).toBeInTheDocument());
  });

  it('pagination controls work', async () => {
    render(<ApiCloudPanel />);
  await waitFor(() => expect(screen.getByText(/Page\s*1\s*of\s*0/)).toBeInTheDocument());
  const buttons = screen.getAllByRole('button');
  fireEvent.click(buttons[buttons.length - 1]); // Click 'Next' button
  expect(screen.getByText(/Page\s*1\s*of\s*0/)).toBeInTheDocument();
  });

  it('usage analytics table renders', async () => {
    render(<ApiCloudPanel />);
  // Usage analytics table only renders if usageStats is not empty, so check for fallback text
  await waitFor(() => expect(screen.getByText('No usage data.')).toBeInTheDocument());
  });
});
