import { cleanup, render, screen, waitFor } from '@testing-library/react';
import { afterEach, expect, test, vi } from 'vitest';
import App from './App';
import api from './auth/auth-request-api';

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

test('the migrated client supports direct login routes and MUI rendering', async () => {
  const session = vi.spyOn(api, 'getLoggedIn').mockResolvedValue({
    status: 200, data: { loggedIn: false, user: null },
  });
  history.replaceState(null, '', '/login/');
  render(<App />);
  expect(await screen.findByRole('heading', { name: 'Sign in' })).toBeTruthy();
  expect(screen.getByLabelText(/^Email Address/)).toBeTruthy();
  expect(screen.getByLabelText(/^Password/)).toBeTruthy();
  await waitFor(() => expect(session).toHaveBeenCalled());
});
