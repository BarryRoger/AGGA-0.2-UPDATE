import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, Lock, Mail, ShieldCheck, User } from 'lucide-react';
import { AuthLayout } from '../../components/layout/AuthLayout';
import { AlertBanner, Badge, Button, Input } from '../../components/ui';
import { useLanguage } from '../../context/LanguageContext';
import { usePrototypeSession } from '../../context/PrototypeSessionContext';
import { useToast } from '../../context/ToastContext';

const MAX_ATTEMPTS = 3;

export const LoginPage: React.FC = () => {
  const { t } = useLanguage();
  const { loginWithCredentials } = usePrototypeSession();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [email, setEmail] = useState('ibrahim@agga-demo.io');
  const [password, setPassword] = useState('agga2026');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [errorMessage, setErrorMessage] = useState('');
  const [attemptsLeft, setAttemptsLeft] = useState(MAX_ATTEMPTS);
  const [submitting, setSubmitting] = useState(false);

  const isLocked = attemptsLeft <= 0;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isLocked || submitting) return;

    const normalizedEmail = email.trim().toLowerCase();

    if (!normalizedEmail || !normalizedEmail.includes('@') || password.trim().length < 4) {
      const next = Math.max(0, attemptsLeft - 1);
      setAttemptsLeft(next);
      setErrorMessage(t.auth.login.invalidError);
      return;
    }

    setErrorMessage('');
    setSubmitting(true);

    const result = await loginWithCredentials(normalizedEmail, password);
    setSubmitting(false);

    if (!result.ok) {
      if (result.code === 'account_suspended') {
        setErrorMessage(t.auth.login.suspendedAccountError);
        return;
      }
      const next = Math.max(0, attemptsLeft - 1);
      setAttemptsLeft(next);
      setErrorMessage(result.message || t.auth.login.invalidError);
      return;
    }

    if (result.user.platformRole === 'system_admin') {
      showToast(t.auth.login.demoSuccessAdmin, 'success');
      navigate('/admin');
      return;
    }

    showToast(t.auth.login.demoSuccessUser, 'success');
    navigate('/projects');
  };

  const fillDemoAccount = (type: 'user' | 'admin') => {
    setErrorMessage('');
    setAttemptsLeft(MAX_ATTEMPTS);
    if (type === 'admin') {
      setEmail('admin@agga-demo.io');
      setPassword('admin2026');
    } else {
      setEmail('ibrahim@agga-demo.io');
      setPassword('agga2026');
    }
  };

  return (
    <AuthLayout title={t.auth.login.title} subtitle={t.auth.login.subtitle}>
      <form onSubmit={handleSubmit} className="space-y-4" noValidate>
        {errorMessage && !isLocked && (
          <AlertBanner tone="danger">
            <div>{errorMessage}</div>
            <div className="mt-1 font-medium">
              {t.auth.login.attemptsRemaining} {attemptsLeft}
            </div>
          </AlertBanner>
        )}

        {isLocked && (
          <AlertBanner tone="warning">
            <p>{t.auth.login.attemptsLocked}</p>
            <button
              type="button"
              onClick={() => {
                setAttemptsLeft(MAX_ATTEMPTS);
                setErrorMessage('');
              }}
              className="mt-2 text-xs font-semibold underline cursor-pointer"
            >
              {t.auth.login.resetAttempts}
            </button>
          </AlertBanner>
        )}

        <Input
          type="email"
          label={t.auth.login.emailLabel}
          placeholder={t.auth.login.emailPlaceholder}
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          startIcon={<Mail className="h-4 w-4" />}
          disabled={isLocked}
          autoComplete="email"
        />

        <div>
          <div className="flex items-center justify-between mb-1.5">
            <label
              htmlFor="login-password"
              className="text-xs font-medium text-[var(--text-secondary)]"
            >
              {t.auth.login.passwordLabel}
            </label>
            <Link
              to="/forgot-password"
              className="text-xs font-medium text-[var(--brand-primary)] hover:underline"
            >
              {t.auth.login.forgotLink}
            </Link>
          </div>
          <div className="relative">
            <span className="pointer-events-none absolute inset-y-0 start-3 flex items-center text-[var(--text-muted)]">
              <Lock className="h-4 w-4" />
            </span>
            <input
              id="login-password"
              type={showPassword ? 'text' : 'password'}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder={t.auth.login.passwordPlaceholder}
              disabled={isLocked}
              autoComplete="current-password"
              className="w-full h-10 rounded-xl border border-[var(--border-default)] bg-[var(--bg-surface)] ps-9 pe-10 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--brand-primary)] focus:outline-none"
            />
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              className="absolute inset-y-0 end-2.5 flex items-center text-[var(--text-muted)] hover:text-[var(--text-primary)] cursor-pointer p-1"
              aria-label="Toggle password visibility"
            >
              {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>
        </div>

        <label className="flex items-center gap-2 text-xs text-[var(--text-secondary)] cursor-pointer select-none">
          <input
            type="checkbox"
            checked={rememberMe}
            onChange={(e) => setRememberMe(e.target.checked)}
            className="h-4 w-4 rounded border-[var(--border-default)] accent-[var(--brand-primary)]"
          />
          <span>{t.auth.login.rememberMe}</span>
        </label>

        <Button type="submit" variant="primary" fullWidth size="lg" disabled={isLocked}>
          {t.auth.login.submitBtn}
        </Button>

        {/* Prototype Quick-Fill Accounts Helper (Preview Only) */}
        <div className="pt-4 border-t border-[var(--border-subtle)] space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <p className="text-xs font-semibold text-[var(--text-primary)]">
              {t.auth.login.demoBoxTitle}
            </p>
            <Badge variant="warning">{t.auth.login.demoBoxBadge}</Badge>
          </div>
          <p className="text-[11px] text-[var(--text-muted)] leading-relaxed">
            {t.auth.login.demoBoxHint}
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              leftIcon={<User className="h-3.5 w-3.5 text-[var(--brand-primary)]" />}
              onClick={() => fillDemoAccount('user')}
              className="!justify-start"
            >
              {t.auth.login.demoUserBtn}
            </Button>
            <Button
              type="button"
              variant="outline"
              size="sm"
              leftIcon={<ShieldCheck className="h-3.5 w-3.5 text-[var(--brand-teal)]" />}
              onClick={() => fillDemoAccount('admin')}
              className="!justify-start"
            >
              {t.auth.login.demoAdminBtn}
            </Button>
          </div>
        </div>

        <p className="text-center text-xs text-[var(--text-secondary)] pt-2">
          {t.auth.login.noAccount}{' '}
          <Link to="/register" className="font-semibold text-[var(--brand-primary)] hover:underline">
            {t.auth.login.createAccountLink}
          </Link>
        </p>
      </form>
    </AuthLayout>
  );
};
