import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import LoginPage from '../app/login/page';

describe('LoginPage', () => {
  it('renders login form with all inputs and buttons', () => {
    render(<LoginPage />);

    expect(screen.getByText('Welcome Back')).toBeInTheDocument();
    expect(screen.getByPlaceholderText('user@example.com')).toBeInTheDocument();
    expect(screen.getByPlaceholderText('••••••••••••')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /sign in/i })).toBeInTheDocument();
    expect(screen.getByText(/don't have an account\?/i)).toBeInTheDocument();
    expect(screen.getByText('Back to Canvas')).toBeInTheDocument();
  });

  it('toggles password visibility when clicking eye button', () => {
    render(<LoginPage />);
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
    render(<LoginPage />);
    
    const emailInput = screen.getByPlaceholderText('user@example.com');
    const passwordInput = screen.getByPlaceholderText('••••••••••••');
    const submitButton = screen.getByRole('button', { name: /sign in/i });

    fireEvent.change(emailInput, { target: { value: 'invalidemail' } });
    fireEvent.change(passwordInput, { target: { value: 'password123' } });
    fireEvent.click(submitButton);

    expect(await screen.findByText('Please enter a valid email address.')).toBeInTheDocument();
  });

  it('handles successful authentication state', async () => {
    render(<LoginPage />);

    const emailInput = screen.getByPlaceholderText('user@example.com');
    const passwordInput = screen.getByPlaceholderText('••••••••••••');
    const submitButton = screen.getByRole('button', { name: /sign in/i });

    fireEvent.change(emailInput, { target: { value: 'test@example.com' } });
    fireEvent.change(passwordInput, { target: { value: 'secret123' } });
    fireEvent.click(submitButton);

    expect(screen.getByText('Authenticating...')).toBeInTheDocument();

    await waitFor(
      () => {
        expect(screen.getByText('Authenticated!')).toBeInTheDocument();
      },
      { timeout: 2000 }
    );

    expect(screen.getByText('Go to Workflow Canvas')).toBeInTheDocument();
  });
});
