import React, { useState } from 'react';
import { api } from '../services/api';
import { Mail, Lock, Loader } from 'lucide-react';

export const Login = ({ onLoginSuccess, switchToRegister, goHome }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      await api.auth.login(email, password);
      onLoginSuccess();
    } catch (err) {
      setError(err.message || 'Incorrect email or password. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-ivory flex items-center justify-center px-4 relative overflow-hidden">
      {/* Subtle warm radial glow backdrops */}
      <div className="absolute -top-24 -left-24 w-96 h-96 bg-gold/10 rounded-full blur-[90px] pointer-events-none" />
      <div className="absolute -bottom-24 -right-24 w-96 h-96 bg-teal/10 rounded-full blur-[90px] pointer-events-none" />

      <div className="w-full max-w-md premium-card p-8 relative z-10">
        <div className="text-center mb-8">
          <button
            type="button"
            onClick={goHome}
            className="w-12 h-12 rounded-2xl bg-gold-gradient flex items-center justify-center font-serif font-bold text-xl text-navy shadow-gold mx-auto mb-4 hover:shadow-gold-hover transition-shadow"
            aria-label="Back to SmartBiz AI home"
          >
            S
          </button>
          <h2 className="font-serif text-3xl font-bold text-navy tracking-tight">Welcome Back</h2>
          <p className="text-sm text-ink-secondary mt-2">Sign in to SmartBiz AI Dashboard</p>
        </div>

        {error && (
          <div className="mb-6 p-4 bg-danger-pale border border-danger-border text-danger-dark text-sm rounded-xl">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="premium-label mb-2">Email Address</label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-ink-muted">
                <Mail size={16} />
              </span>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="analyst@smartbiz.com"
                className="premium-input py-2.5 pl-10 pr-4"
              />
            </div>
          </div>

          <div>
            <label className="premium-label mb-2">Password</label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-ink-muted">
                <Lock size={16} />
              </span>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="premium-input py-2.5 pl-10 pr-4"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-gold-gradient text-navy py-3 rounded-full font-bold text-sm transition-all duration-200 flex items-center justify-center space-x-2 disabled:opacity-50 disabled:cursor-not-allowed shadow-gold hover:shadow-gold-hover"
          >
            {loading ? (
              <Loader size={18} className="animate-spin" />
            ) : (
              <span>Sign In</span>
            )}
          </button>
        </form>

        <div className="text-center mt-6 space-y-2">
          <p className="text-sm text-ink-secondary">
            Don't have an account?{' '}
            <button
              onClick={switchToRegister}
              className="text-navy font-semibold hover:text-gold-dark underline-offset-4 hover:underline"
            >
              Sign Up
            </button>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Login;
