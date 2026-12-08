import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { getErrorMessage } from '../api';
import { useAuth } from '../context/AuthContext';

export function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const user = await login(email, password);
      navigate(user.role === 'admin' ? '/admin' : '/my-nominations');
    } catch (err) {
      setError(getErrorMessage(err, 'Invalid email or password'));
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto mt-12 max-w-md px-4">
      <div className="rounded-2xl border border-[#E8E2D9] bg-white p-7">
        <h1 className="text-2xl font-bold text-[#1C1917]">Sign In</h1>
        <p className="mt-1 text-sm text-[#6B625B]">OCAI Awards 2026 Portal</p>

        {error && (
          <div className="mt-4 rounded-lg bg-rose-50 p-3 text-sm text-rose-700">{error}</div>
        )}

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div>
            <label className="mb-1 block text-sm font-medium text-[#1C1917]">Email</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full rounded-lg border border-[#E8E2D9] px-3 py-2 text-sm focus:border-[#FF4D2D] focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium text-[#1C1917]">Password</label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full rounded-lg border border-[#E8E2D9] px-3 py-2 text-sm focus:border-[#FF4D2D] focus:outline-none"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-lg bg-[#FF4D2D] py-2.5 text-sm font-semibold text-white hover:bg-[#E03E1F] disabled:opacity-50"
          >
            {loading ? 'Signing in...' : 'Sign In'}
          </button>
        </form>

        <div className="mt-5 rounded-xl border border-[#E8E2D9] bg-[#FAF8F5] p-3.5 text-xs text-[#6B625B]">
          <p className="font-semibold text-[#1C1917]">Demo Accounts:</p>
          <div className="mt-2 flex gap-2">
            <button
              type="button"
              onClick={() => {
                setEmail('aarav.sharma@example.com');
                setPassword('User@2026');
              }}
              className="rounded-lg border border-[#E8E2D9] bg-white px-2.5 py-1 font-medium text-[#1C1917] hover:bg-[#FAF8F5]"
            >
              Fill Customer
            </button>
            <button
              type="button"
              onClick={() => {
                setEmail('admin@ocaiawards.org');
                setPassword('Admin@2026');
              }}
              className="rounded-lg border border-[#FF4D2D]/30 bg-[#FF4D2D]/10 px-2.5 py-1 font-semibold text-[#FF4D2D] hover:bg-[#FF4D2D]/15"
            >
              Fill Admin
            </button>
          </div>
        </div>

        <p className="mt-4 text-center text-sm text-[#6B625B]">
          New user?{' '}
          <Link to="/register" className="font-semibold text-[#FF4D2D] hover:underline">
            Create an account
          </Link>
        </p>
      </div>
    </div>
  );
}
