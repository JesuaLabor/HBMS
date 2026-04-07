import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Building2, User, Mail, Lock } from 'lucide-react';
import { useMutation } from '@tanstack/react-query';
import { api } from '../../lib/api';
import { useAuthStore } from '../../stores/auth.store';
import toast from 'react-hot-toast';

export default function RegisterPage() {
  const [form, setForm] = useState({ name: '', email: '', password: '', role: 'OWNER' });
  const { setAuth } = useAuthStore();
  const navigate = useNavigate();

  const { mutate, isPending } = useMutation({
    mutationFn: () => api.post('/auth/register', form),
    onSuccess: ({ data }) => {
      setAuth(data.data.user, data.data.tokens.accessToken, data.data.tokens.refreshToken);
      toast.success('Account created!');
      navigate('/dashboard');
    },
    onError: (err: any) => toast.error(err.response?.data?.error ?? 'Registration failed'),
  });

  const set = (k: string) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
    setForm((f) => ({ ...f, [k]: e.target.value }));

  return (
    <div className="min-h-screen bg-surface flex items-center justify-center p-4">
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -right-40 w-96 h-96 bg-primary-600/10 rounded-full blur-3xl" />
      </div>

      <div className="w-full max-w-md relative animate-slide-up">
        <div className="text-center mb-8">
          <div className="inline-flex w-14 h-14 bg-primary-600 rounded-2xl items-center justify-center shadow-glow mb-4">
            <Building2 size={28} className="text-white" />
          </div>
          <h1 className="text-2xl font-bold text-white">Create your account</h1>
          <p className="text-gray-400 text-sm mt-1">Start managing your boarding house today</p>
        </div>

        <div className="card p-8">
          <form onSubmit={(e) => { e.preventDefault(); mutate(); }} className="space-y-5">
            <div>
              <label className="label">Full name</label>
              <div className="relative">
                <User size={16} className="absolute left-3.5 top-3 text-gray-500" />
                <input id="name" type="text" className="input pl-10" placeholder="Maria Santos"
                  value={form.name} onChange={set('name')} required />
              </div>
            </div>

            <div>
              <label className="label">Email address</label>
              <div className="relative">
                <Mail size={16} className="absolute left-3.5 top-3 text-gray-500" />
                <input id="reg-email" type="email" className="input pl-10" placeholder="you@example.com"
                  value={form.email} onChange={set('email')} required />
              </div>
            </div>

            <div>
              <label className="label">Password</label>
              <div className="relative">
                <Lock size={16} className="absolute left-3.5 top-3 text-gray-500" />
                <input id="reg-password" type="password" className="input pl-10" placeholder="Min. 8 characters"
                  value={form.password} onChange={set('password')} required minLength={8} />
              </div>
            </div>

            <div>
              <label className="label">I am a</label>
              <select id="role" className="input" value={form.role} onChange={set('role')}>
                <option value="OWNER">Boarding House Owner / Manager</option>
                <option value="TENANT">Tenant / Boarder</option>
              </select>
            </div>

            <button type="submit" className="btn-primary w-full justify-center btn-lg" disabled={isPending}>
              {isPending ? 'Creating account…' : 'Create account'}
            </button>
          </form>
        </div>

        <p className="text-center text-sm text-gray-500 mt-5">
          Already have an account?{' '}
          <Link to="/login" className="text-primary-400 hover:text-primary-300 font-medium">Sign in</Link>
        </p>
      </div>
    </div>
  );
}
