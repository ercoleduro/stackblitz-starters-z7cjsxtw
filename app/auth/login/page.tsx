'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { useAuth } from '../../contexts/AuthContext';
import { EnvelopeIcon, LockClosedIcon, EyeIcon, EyeSlashIcon } from '@heroicons/react/24/outline';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [showResetModal, setShowResetModal] = useState(false);
  const [resetEmail, setResetEmail] = useState('');
  const [resetSent, setResetSent] = useState(false);

  const { signIn, resetPassword } = useAuth();
  const router = useRouter();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    const { error } = await signIn(email, password);

    if (error) {
      setError(error.message === 'Invalid login credentials'
        ? 'Email o password non corretti'
        : error.message);
      setLoading(false);
    } else {
      router.push('/');
    }
  };

  const handleResetPassword = async () => {
    if (!resetEmail) return;
    setLoading(true);
    const { error } = await resetPassword(resetEmail);
    if (error) {
      setError(error.message);
    } else {
      setResetSent(true);
    }
    setLoading(false);
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4" style={{ background: 'var(--background)' }}>
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md"
      >
        <div className="card p-8">
          {/* Logo/Header */}
          <div className="text-center mb-8">
            <span className="text-5xl">🍞</span>
            <h1 className="text-2xl font-bold mt-4" style={{ color: 'var(--text)' }}>
              Bakery App
            </h1>
            <p className="text-sm mt-2" style={{ color: 'var(--text-muted)' }}>
              Accedi al tuo ricettario
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Email */}
            <div>
              <label className="block text-sm font-medium mb-2" style={{ color: 'var(--text-muted)' }}>
                Email
              </label>
              <div className="relative">
                <EnvelopeIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5" style={{ color: 'var(--text-muted)' }} />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="la-tua-email@esempio.com"
                  required
                  className="input w-full pl-10"
                  style={{ background: 'var(--surface)', borderColor: 'var(--border)' }}
                />
              </div>
            </div>

            {/* Password */}
            <div>
              <label className="block text-sm font-medium mb-2" style={{ color: 'var(--text-muted)' }}>
                Password
              </label>
              <div className="relative">
                <LockClosedIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5" style={{ color: 'var(--text-muted)' }} />
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="La tua password"
                  required
                  className="input w-full pl-10 pr-10"
                  style={{ background: 'var(--surface)', borderColor: 'var(--border)' }}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2"
                >
                  {showPassword ? (
                    <EyeSlashIcon className="w-5 h-5" style={{ color: 'var(--text-muted)' }} />
                  ) : (
                    <EyeIcon className="w-5 h-5" style={{ color: 'var(--text-muted)' }} />
                  )}
                </button>
              </div>
            </div>

            {/* Error */}
            {error && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="p-3 rounded-lg text-sm"
                style={{ background: 'rgba(239, 68, 68, 0.1)', color: '#DC2626' }}
              >
                {error}
              </motion.div>
            )}

            {/* Submit */}
            <button
              type="submit"
              disabled={loading}
              className="btn btn-primary w-full py-3"
            >
              {loading ? 'Caricamento...' : 'Accedi'}
            </button>

            {/* Forgot Password Link */}
            <button
              type="button"
              onClick={() => setShowResetModal(true)}
              className="w-full text-sm text-center hover:underline"
              style={{ color: 'var(--text-muted)' }}
            >
              Password dimenticata?
            </button>
          </form>

          {/* Register Link */}
          <div className="mt-6 pt-6 text-center" style={{ borderTop: '1px solid var(--border)' }}>
            <p className="text-sm" style={{ color: 'var(--text-muted)' }}>
              Non hai un account?{' '}
              <Link href="/auth/register" className="font-medium hover:underline" style={{ color: 'var(--primary)' }}>
                Registrati
              </Link>
            </p>
          </div>
        </div>
      </motion.div>

      {/* Reset Password Modal */}
      {showResetModal && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="fixed inset-0 flex items-center justify-center p-4 z-50"
          style={{ background: 'rgba(0, 0, 0, 0.5)' }}
          onClick={() => {
            setShowResetModal(false);
            setResetSent(false);
            setError(null);
          }}
        >
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="card p-6 w-full max-w-sm"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="text-lg font-bold mb-4" style={{ color: 'var(--text)' }}>
              Reimposta Password
            </h3>

            {resetSent ? (
              <div className="text-center">
                <p className="text-sm mb-4" style={{ color: 'var(--text-muted)' }}>
                  Se esiste un account con questa email, riceverai un link per reimpostare la password.
                </p>
                <button
                  onClick={() => {
                    setShowResetModal(false);
                    setResetSent(false);
                  }}
                  className="btn btn-primary w-full"
                >
                  Chiudi
                </button>
              </div>
            ) : (
              <>
                <p className="text-sm mb-4" style={{ color: 'var(--text-muted)' }}>
                  Inserisci la tua email per ricevere un link di reimpostazione password.
                </p>
                <input
                  type="email"
                  value={resetEmail}
                  onChange={(e) => setResetEmail(e.target.value)}
                  placeholder="la-tua-email@esempio.com"
                  className="input w-full mb-4"
                  style={{ background: 'var(--surface)', borderColor: 'var(--border)' }}
                />
                {error && (
                  <p className="text-sm mb-4" style={{ color: '#DC2626' }}>{error}</p>
                )}
                <div className="flex gap-3">
                  <button
                    onClick={() => {
                      setShowResetModal(false);
                      setError(null);
                    }}
                    className="btn btn-secondary flex-1"
                  >
                    Annulla
                  </button>
                  <button
                    onClick={handleResetPassword}
                    disabled={loading || !resetEmail}
                    className="btn btn-primary flex-1"
                  >
                    {loading ? 'Invio...' : 'Invia'}
                  </button>
                </div>
              </>
            )}
          </motion.div>
        </motion.div>
      )}
    </div>
  );
}
