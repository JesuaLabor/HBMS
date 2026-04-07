import { render, screen, fireEvent } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import LoginPage from './LoginPage';
import { useAuthStore } from '../../stores/auth.store';
import { useMutation } from '@tanstack/react-query';
import { describe, it, expect, vi } from 'vitest';

vi.mock('../../stores/auth.store', () => ({
  useAuthStore: vi.fn(),
}));

vi.mock('@tanstack/react-query', () => ({
  useMutation: vi.fn(),
}));

describe('LoginPage Component', () => {
  it('renders login form', () => {
    (useAuthStore as any).mockReturnValue({ setAuth: vi.fn() });
    (useMutation as any).mockReturnValue({ mutate: vi.fn(), isPending: false });

    render(
      <BrowserRouter>
        <LoginPage />
      </BrowserRouter>
    );

    expect(screen.getByPlaceholderText('you@example.com')).toBeInTheDocument();
    expect(screen.getByPlaceholderText('••••••••')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /sign in/i })).toBeInTheDocument();
  });

  it('calls login mutation on submit', () => {
    const mockMutate = vi.fn();
    (useAuthStore as any).mockReturnValue({ setAuth: vi.fn() });
    (useMutation as any).mockReturnValue({ mutate: mockMutate, isPending: false });

    render(
      <BrowserRouter>
        <LoginPage />
      </BrowserRouter>
    );

    fireEvent.change(screen.getByPlaceholderText('you@example.com'), { target: { value: 'test@example.com' } });
    fireEvent.change(screen.getByPlaceholderText('••••••••'), { target: { value: 'password123' } });
    fireEvent.click(screen.getByRole('button', { name: /sign in/i }));

    expect(mockMutate).toHaveBeenCalled();
  });
});
