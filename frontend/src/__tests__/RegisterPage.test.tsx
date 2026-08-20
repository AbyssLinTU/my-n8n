import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import RegisterPage from '../app/register/page';

describe('RegisterPage', () => {
  it('renders registration form elements correctly', () => {
    render(<RegisterPage />);

    expect(screen.getByText('Create an Account')).toBeInTheDocument();
    expect(screen.getByPlaceholderText('Alex Mercer')).toBeInTheDocument();
    expect(screen.getByPlaceholderText('alex@example.com')).toBeInTheDocument();
    expect(screen.getByPlaceholderText('At least 6 characters')).toBeInTheDocument();
    expect(screen.getByPlaceholderText('Re-enter your password')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /create account/i })).toBeInTheDocument();
    expect(screen.getByText(/already have an account\?/i)).toBeInTheDocument();
  });

  it('shows password strength indicator as password is typed', () => {
    render(<RegisterPage />);
    const passwordInput = screen.getByPlaceholderText('At least 6 characters');

    fireEvent.change(passwordInput, { target: { value: '123' } });
    expect(screen.getByText('Weak')).toBeInTheDocument();

    fireEvent.change(passwordInput, { target: { value: 'pass123' } });
    expect(screen.getByText('Medium')).toBeInTheDocument();

    fireEvent.change(passwordInput, { target: { value: 'SuperSecret123!' } });
    expect(screen.getByText('Strong')).toBeInTheDocument();
  });

  it('shows error if passwords do not match', async () => {
    render(<RegisterPage />);

    const nameInput = screen.getByPlaceholderText('Alex Mercer');
    const emailInput = screen.getByPlaceholderText('alex@example.com');
    const passwordInput = screen.getByPlaceholderText('At least 6 characters');
    const confirmInput = screen.getByPlaceholderText('Re-enter your password');
    const termsCheckbox = screen.getByRole('checkbox');
    const submitButton = screen.getByRole('button', { name: /create account/i });

    fireEvent.change(nameInput, { target: { value: 'John Doe' } });
    fireEvent.change(emailInput, { target: { value: 'john@example.com' } });
    fireEvent.change(passwordInput, { target: { value: 'password123' } });
    fireEvent.change(confirmInput, { target: { value: 'passwordXYZ' } });
    fireEvent.click(termsCheckbox);
    fireEvent.click(submitButton);

    expect(await screen.findByText('Passwords do not match.')).toBeInTheDocument();
  });

  it('shows error if terms of service are not accepted', async () => {
    render(<RegisterPage />);

    const nameInput = screen.getByPlaceholderText('Alex Mercer');
    const emailInput = screen.getByPlaceholderText('alex@example.com');
    const passwordInput = screen.getByPlaceholderText('At least 6 characters');
    const confirmInput = screen.getByPlaceholderText('Re-enter your password');
    const submitButton = screen.getByRole('button', { name: /create account/i });

    fireEvent.change(nameInput, { target: { value: 'John Doe' } });
    fireEvent.change(emailInput, { target: { value: 'john@example.com' } });
    fireEvent.change(passwordInput, { target: { value: 'password123' } });
    fireEvent.change(confirmInput, { target: { value: 'password123' } });
    fireEvent.click(submitButton);

    expect(
      await screen.findByText('You must accept the Terms of Service to create an account.')
    ).toBeInTheDocument();
  });

  it('handles successful registration process', async () => {
    render(<RegisterPage />);

    const nameInput = screen.getByPlaceholderText('Alex Mercer');
    const emailInput = screen.getByPlaceholderText('alex@example.com');
    const passwordInput = screen.getByPlaceholderText('At least 6 characters');
    const confirmInput = screen.getByPlaceholderText('Re-enter your password');
    const termsCheckbox = screen.getByRole('checkbox');
    const submitButton = screen.getByRole('button', { name: /create account/i });

    fireEvent.change(nameInput, { target: { value: 'Jane Doe' } });
    fireEvent.change(emailInput, { target: { value: 'jane@example.com' } });
    fireEvent.change(passwordInput, { target: { value: 'password123' } });
    fireEvent.change(confirmInput, { target: { value: 'password123' } });
    fireEvent.click(termsCheckbox);
    fireEvent.click(submitButton);

    expect(screen.getByText('Creating Account...')).toBeInTheDocument();

    await waitFor(
      () => {
        expect(screen.getByText('Registration Successful!')).toBeInTheDocument();
      },
      { timeout: 2000 }
    );

    expect(screen.getByText('Proceed to Sign In')).toBeInTheDocument();
  });
});
