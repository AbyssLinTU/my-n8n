import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import LoginPage from '../app/login/page';
import { createQueryWrapper } from './test-utils';
import * as authApi from '../api/auth.api';

jest.mock('../api/auth.api');
const mockAuthApi = authApi as jest.Mocked<typeof authApi>;

describe('LoginPage', () => {
  it('renders login form with all inputs and buttons', () => {
    render(<LoginPage />, { wrapper: createQueryWrapper() });

    expect(screen.getByText('Welcome Back')).toBeInTheDocument();
    expect(screen.getByPlaceholderText('user@example.com')).toBeInTheDocument();
    expect(screen.getByPlaceholderText('••••••••••••')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /sign in/i })).toBeInTheDocument();
    expect(screen.getByText(/don't have an account\?/i)).toBeInTheDocument();
    expect(screen.getByText('Back to Canvas')).toBeInTheDocument();
  });

  it('toggles password visibility when clicking eye button', () => {
    render(<LoginPage />, { wrapper: createQueryWrapper() });
    const passwordInput = screen.getByPlaceholderText('••••••••••••') as HTMLInputElement;

    expect(passwordInput.type).toBe('password');

    // Click toggle button
    const toggleButton = passwordInput.nextElementSibling as HTMLButtonElement;
    fireEvent.click(toggleButton);

    expect(passwordInput.type).toBe('text');

    fireEvent.click(toggleButton);
    expect(passwordInput.type).toBe('password');
  });

  it('displays error when submitting with invalid email', async () => {
    render(<LoginPage />, { wrapper: createQueryWrapper() });
    
    const emailInput = screen.getByPlaceholderText('user@example.com');
    const passwordInput = screen.getByPlaceholderText('••••••••••••');
    const submitButton = screen.getByRole('button', { name: /sign in/i });

    fireEvent.change(emailInput, { target: { value: 'invalidemail' } });
    fireEvent.change(passwordInput, { target: { value: 'password123' } });
    fireEvent.click(submitButton);

    expect(await screen.findByText('Please enter a valid email address.')).toBeInTheDocument();
  });

  it('handles successful authentication state', async () => {
    let resolveLogin: (value: unknown) => void = () => undefined;
    mockAuthApi.loginApi.mockImplementation(
      () => new Promise((resolve) => { resolveLogin = resolve; }) as never
    );

    render(<LoginPage />, { wrapper: createQueryWrapper() });

    fireEvent.change(screen.getByPlaceholderText('user@example.com'), { target: { value: 'test@example.com' } });
    fireEvent.change(screen.getByPlaceholderText('••••••••••••'), { target: { value: 'secret123' } });
    fireEvent.click(screen.getByRole('button', { name: /sign in/i }));

    expect(await screen.findByText('Authenticating...')).toBeInTheDocument();

    resolveLogin({ data: { accessToken: 'token', refreshToken: 'refresh' } });

    expect(await screen.findByText('Authenticated!')).toBeInTheDocument();
    expect(screen.getByText('Go to Workflow Canvas')).toBeInTheDocument();
    expect(mockAuthApi.loginApi).toHaveBeenCalledWith({ email: 'test@example.com', password: 'secret123' });
  });
});
