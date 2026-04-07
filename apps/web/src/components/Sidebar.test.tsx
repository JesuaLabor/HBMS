import { render, screen } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import Sidebar from './Sidebar';
import { useAuthStore } from '../stores/auth.store';
import { describe, it, expect, vi } from 'vitest';

vi.mock('../stores/auth.store', () => ({
  useAuthStore: vi.fn(),
}));

describe('Sidebar Component', () => {
  it('renders navigation links', () => {
    (useAuthStore as any).mockReturnValue({
      user: { name: 'John Doe', role: 'OWNER' },
      logout: vi.fn(),
    });

    render(
      <BrowserRouter>
        <Sidebar />
      </BrowserRouter>
    );

    expect(screen.getByText('Dashboard')).toBeInTheDocument();
    expect(screen.getByText('Rooms')).toBeInTheDocument();
    expect(screen.getByText('Tenants')).toBeInTheDocument();
    expect(screen.getByText('Finance')).toBeInTheDocument();
  });

  it('renders user information', () => {
    (useAuthStore as any).mockReturnValue({
      user: { name: 'Jane Smith', role: 'STAFF' },
      logout: vi.fn(),
    });

    render(
      <BrowserRouter>
        <Sidebar />
      </BrowserRouter>
    );

    expect(screen.getByText('Jane Smith')).toBeInTheDocument();
    expect(screen.getByText('staff')).toBeInTheDocument();
  });
});
