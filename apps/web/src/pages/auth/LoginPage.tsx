import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Building2, Mail, Lock, Eye, EyeOff } from 'lucide-react';
import { useMutation } from '@tanstack/react-query';
import { api } from '../../lib/api';
import { useAuthStore } from '../../stores/auth.store';
import toast from 'react-hot-toast';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [show, setShow] = useState(false);
  const { setAuth } = useAuthStore();
  const navigate = useNavigate();

  const { mutate, isPending } = useMutation({
    mutationFn: () => api.post('/auth/login', { email, password }),
    onSuccess: ({ data }) => {
      setAuth(data.data.user, data.data.tokens.accessToken, data.data.tokens.refreshToken);
      toast.success(`Welcome back, ${data.data.user.name}!`);
      navigate('/dashboard');
    },
    onError: (err: any) => toast.error(err.response?.data?.error ?? 'Login failed'),
  });

  const { mutate: googleLogin, isPending: isGooglePending } = useMutation({
    mutationFn: (idToken: string) => api.post('/auth/google', { idToken }),
    onSuccess: ({ data }) => {
      setAuth(data.data.user, data.data.tokens.accessToken, data.data.tokens.refreshToken);
      toast.success(`Welcome, ${data.data.user.name}!`);
      navigate('/dashboard');
    },
    onError: (err: any) => toast.error('Google login failed'),
  });

  return (
    <div className="min-h-screen bg-surface flex items-center justify-center p-4">
      {/* Background glow */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -left-40 w-96 h-96 bg-primary-600/10 rounded-full blur-3xl" />
        <div className="absolute -bottom-40 -right-40 w-96 h-96 bg-primary-800/10 rounded-full blur-3xl" />
      </div>

      <div className="w-full max-w-md relative animate-slide-up">
        {/* Logo */}
        <div className="text-center mb-8">
          <div className="inline-flex w-14 h-14 bg-primary-600 rounded-2xl items-center justify-center shadow-glow mb-4">
            <Building2 size={28} className="text-white" />
          </div>
          <h1 className="text-2xl font-bold text-white">Welcome back</h1>
          <p className="text-gray-400 text-sm mt-1">Sign in to your HBMS account</p>
        </div>

        {/* Card */}
        <div className="card p-8">
          <form onSubmit={(e) => { e.preventDefault(); mutate(); }} className="space-y-5">
            <div>
              <label className="label">Email address</label>
              <div className="relative">
                <Mail size={16} className="absolute left-3.5 top-3 text-gray-500" />
                <input id="email" type="email" className="input pl-10" placeholder="you@example.com"
                  value={email} onChange={(e) => setEmail(e.target.value)} required />
              </div>
            </div>

            <div>
              <label className="label">Password</label>
              <div className="relative">
                <Lock size={16} className="absolute left-3.5 top-3 text-gray-500" />
                <input id="password" type={show ? 'text' : 'password'} className="input pl-10 pr-10"
                  placeholder="••••••••" value={password} onChange={(e) => setPassword(e.target.value)} required />
                <button type="button" onClick={() => setShow(!show)}
                  className="absolute right-3.5 top-3 text-gray-500 hover:text-gray-300">
                  {show ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            <button type="submit" className="btn-primary w-full justify-center btn-lg" disabled={isPending || isGooglePending}>
              {isPending ? 'Signing in…' : 'Sign in'}
            </button>
          </form>

          <div className="relative my-8 text-center text-xs uppercase tracking-widest text-gray-500 font-black">
            <span className="bg-surface-card px-4 relative z-10">Or continue with</span>
            <div className="absolute top-1/2 left-0 right-0 h-px bg-surface-border" />
          </div>

          <button 
            type="button" 
            onClick={() => googleLogin('mock-google-id-token')}
            className="w-full h-12 bg-white flex items-center justify-center gap-3 rounded-2xl hover:bg-gray-100 transition-all shadow-glow active:scale-[0.98] group"
          >
            <svg width="20" height="20" viewBox="0 0 24 24"><path fill="#EA4335" d="M12.48 10.92v3.28h7.84c-.24 1.84-.92 3.28-2.04 4.4-1.28 1.28-3.28 2.32-6.28 2.32-5.12 0-9.28-4.16-9.28-9.28s4.16-9.28 9.28-9.28c2.8 0 4.96 1.08 6.64 2.76l2.32-2.32c-2.4-2.28-5.56-3.72-8.96-3.72-7.84 0-14.28 6.44-14.28 14.28s6.44 14.28 14.28 14.28c4.24 0 7.44-1.4 9.92-3.92 2.56-2.56 3.4-6.16 3.4-8.88 0-.88-.08-1.72-.24-2.48l-13.12 0z"/></svg>
            <span className="text-gray-900 font-bold text-sm">Google Account</span>
          </button>

          {/* Demo credentials */}
          <div className="mt-6 p-4 bg-surface rounded-xl border border-surface-border text-xs text-gray-400 space-y-1">
            <p className="font-semibold text-gray-300 mb-2">Demo credentials</p>
            <p>Owner:  <span className="text-primary-400">owner@hbms.ph</span> / Owner@1234</p>
            <p>Admin:  <span className="text-primary-400">admin@hbms.ph</span> / Admin@1234</p>
            <p>Tenant: <span className="text-primary-400">tenant@hbms.ph</span> / Tenant@1234</p>
          </div>
        </div>

        <p className="text-center text-sm text-gray-500 mt-5">
          Don't have an account?{' '}
          <Link to="/register" className="text-primary-400 hover:text-primary-300 font-medium">Sign up</Link>
        </p>
      </div>
    </div>
  );
}
