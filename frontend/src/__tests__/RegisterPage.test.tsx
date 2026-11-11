import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import RegisterPage from '../app/register/page';
import { createQueryWrapper } from './test-utils';
import * as authApi from '../api/auth.api';

jest.mock('../api/auth.api');
const mockAuthApi = authApi as jest.Mocked<typeof authApi>;

describe('RegisterPage', () => {
  it('renders registration form elements correctly', () => {
    render(<RegisterPage />, { wrapper: createQueryWrapper() });

    expect(screen.getByText('Create an Account')).toBeInTheDocument();
    expect(screen.getByPlaceholderText('Alex Mercer')).toBeInTheDocument();
    expect(screen.getByPlaceholderText('alex@example.com')).toBeInTheDocument();
    expect(screen.getByPlaceholderText('At least 6 characters')).toBeInTheDocument();
    expect(screen.getByPlaceholderText('Re-enter your password')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /create account/i })).toBeInTheDocument();
    expect(screen.getByText(/already have an account\?/i)).toBeInTheDocument();
  });

  it('shows password strength indicator as password is typed', () => {
    render(<RegisterPage />, { wrapper: createQueryWrapper() });
    const passwordInput = screen.getByPlaceholderText('At least 6 characters');

    fireEvent.change(passwordInput, { target: { value: '123' } });
    expect(screen.getByText('Weak')).toBeInTheDocument();

    fireEvent.change(passwordInput, { target: { value: 'pass123' } });
    expect(screen.getByText('Medium')).toBeInTheDocument();

    fireEvent.change(passwordInput, { target: { value: 'SuperSecret123!' } });
    expect(screen.getByText('Strong')).toBeInTheDocument();
  });

  it('shows error if passwords do not match', async () => {
    render(<RegisterPage />, { wrapper: createQueryWrapper() });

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
    render(<RegisterPage />, { wrapper: createQueryWrapper() });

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
    let resolveRegister: (value: unknown) => void = () => undefined;
    mockAuthApi.registerApi.mockImplementation(
      () => new Promise((resolve) => { resolveRegister = resolve; }) as never
    );

    render(<RegisterPage />, { wrapper: createQueryWrapper() });

    fireEvent.change(screen.getByPlaceholderText('Alex Mercer'), { target: { value: 'Jane Doe' } });
    fireEvent.change(screen.getByPlaceholderText('alex@example.com'), { target: { value: 'jane@example.com' } });
    fireEvent.change(screen.getByPlaceholderText('At least 6 characters'), { target: { value: 'password123' } });
    fireEvent.change(screen.getByPlaceholderText('Re-enter your password'), { target: { value: 'password123' } });
    fireEvent.click(screen.getByRole('checkbox'));
    fireEvent.click(screen.getByRole('button', { name: /create account/i }));

    expect(await screen.findByText('Creating Account...')).toBeInTheDocument();

    resolveRegister({ data: { accessToken: 'token', refreshToken: 'refresh' } });

    expect(await screen.findByText('Registration Successful!')).toBeInTheDocument();
    expect(screen.getByText('Proceed to Sign In')).toBeInTheDocument();
    expect(mockAuthApi.registerApi).toHaveBeenCalledWith({
      name: 'Jane Doe',
      email: 'jane@example.com',
      password: 'password123',
    });
  });
});
