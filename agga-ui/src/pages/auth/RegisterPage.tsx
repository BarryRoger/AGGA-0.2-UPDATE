import React, { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, Lock, Mail, User } from 'lucide-react';
import { AuthLayout } from '../../components/layout/AuthLayout';
import { AlertBanner, Button, Input, Modal } from '../../components/ui';
import { useLanguage } from '../../context/LanguageContext';
import { useToast } from '../../context/ToastContext';

export const RegisterPage: React.FC = () => {
  const { t } = useLanguage();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [agreeTerms, setAgreeTerms] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [termsOpen, setTermsOpen] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const passwordStrength = useMemo(() => {
    if (!password) return null;
    let score = 0;
    if (password.length >= 8) score += 1;
    if (/[A-Z]/.test(password) || /[0-9]/.test(password)) score += 1;
    if (/[^A-Za-z0-9]/.test(password) && password.length >= 10) score += 1;
    if (score <= 1) return { label: t.auth.register.strength.weak, pct: 33, color: 'bg-[var(--status-danger)]' };
    if (score === 2) return { label: t.auth.register.strength.medium, pct: 66, color: 'bg-[var(--status-warning)]' };
    return { label: t.auth.register.strength.strong, pct: 100, color: 'bg-[var(--status-success)]' };
  }, [password, t.auth.register.strength]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const nextErrors: Record<string, string> = {};

    if (!fullName.trim()) {
      nextErrors.fullName = t.auth.register.errors.nameRequired;
    }
    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      nextErrors.email = t.auth.register.errors.emailInvalid;
    }
    if (password.length < 8) {
      nextErrors.password = t.auth.register.errors.passwordShort;
    }
    if (password !== confirmPassword) {
      nextErrors.confirmPassword = t.auth.register.errors.passwordMismatch;
    }
    if (!agreeTerms) {
      nextErrors.terms = t.auth.register.errors.termsRequired;
    }

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    showToast(t.auth.register.successToast, 'success');
    navigate('/verify-email-sent', { state: { email: email.trim() } });
  };

  return (
    <AuthLayout title={t.auth.register.title} subtitle={t.auth.register.subtitle}>
      <form onSubmit={handleSubmit} className="space-y-4" noValidate>
        {/* Strictly NO role selection in public registration */}
        <Input
          label={t.auth.register.fullNameLabel}
          placeholder={t.auth.register.fullNamePlaceholder}
          value={fullName}
          onChange={(e) => setFullName(e.target.value)}
          error={errors.fullName}
          startIcon={<User className="h-4 w-4" />}
          autoComplete="name"
        />

        <Input
          type="email"
          label={t.auth.register.emailLabel}
          placeholder={t.auth.register.emailPlaceholder}
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          error={errors.email}
          startIcon={<Mail className="h-4 w-4" />}
          autoComplete="email"
        />

        <div>
          <label
            htmlFor="reg-password"
            className="block text-xs font-medium text-[var(--text-secondary)] mb-1.5"
          >
            {t.auth.register.passwordLabel}
          </label>
          <div className="relative">
            <span className="pointer-events-none absolute inset-y-0 start-3 flex items-center text-[var(--text-muted)]">
              <Lock className="h-4 w-4" />
            </span>
            <input
              id="reg-password"
              type={showPassword ? 'text' : 'password'}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder={t.auth.register.passwordPlaceholder}
              autoComplete="new-password"
              className={`w-full h-10 rounded-xl border bg-[var(--bg-surface)] ps-9 pe-10 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--brand-primary)] focus:outline-none ${
                errors.password ? 'border-[var(--status-danger)]' : 'border-[var(--border-default)]'
              }`}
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
          {errors.password && (
            <p className="mt-1 text-xs text-[var(--status-danger)]">{errors.password}</p>
          )}
          {passwordStrength && (
            <div className="mt-2 space-y-1">
              <div className="h-1.5 w-full rounded-full bg-[var(--bg-subtle)] overflow-hidden">
                <div
                  style={{ width: `${passwordStrength.pct}%` }}
                  className={`h-full rounded-full transition-all duration-200 ${passwordStrength.color}`}
                />
              </div>
              <p className="text-[11px] text-[var(--text-muted)]">
                {t.auth.register.strength.label}{' '}
                <span className="font-semibold text-[var(--text-primary)]">
                  {passwordStrength.label}
                </span>
              </p>
            </div>
          )}
        </div>

        <Input
          type={showPassword ? 'text' : 'password'}
          label={t.auth.register.confirmPasswordLabel}
          placeholder={t.auth.register.confirmPasswordPlaceholder}
          value={confirmPassword}
          onChange={(e) => setConfirmPassword(e.target.value)}
          error={errors.confirmPassword}
          startIcon={<Lock className="h-4 w-4" />}
          autoComplete="new-password"
        />

        <div>
          <label className="flex items-start gap-2.5 text-xs text-[var(--text-secondary)] cursor-pointer select-none">
            <input
              type="checkbox"
              checked={agreeTerms}
              onChange={(e) => setAgreeTerms(e.target.checked)}
              className="mt-0.5 h-4 w-4 rounded border-[var(--border-default)] accent-[var(--brand-primary)] shrink-0"
            />
            <span>
              {t.auth.register.agreeTermsPrefix}{' '}
              <button
                type="button"
                onClick={() => setTermsOpen(true)}
                className="font-semibold text-[var(--brand-primary)] hover:underline cursor-pointer"
              >
                {t.auth.register.termsLink}
              </button>
            </span>
          </label>
          {errors.terms && (
            <p className="mt-1 text-xs text-[var(--status-danger)]">{errors.terms}</p>
          )}
        </div>

        <AlertBanner tone="info">{t.auth.register.roleRuleNote}</AlertBanner>

        <Button type="submit" variant="primary" fullWidth size="lg">
          {t.auth.register.submitBtn}
        </Button>

        <p className="text-center text-xs text-[var(--text-secondary)] pt-1">
          {t.auth.register.hasAccount}{' '}
          <Link to="/login" className="font-semibold text-[var(--brand-primary)] hover:underline">
            {t.auth.register.loginLink}
          </Link>
        </p>
      </form>

      <Modal
        open={termsOpen}
        onClose={() => setTermsOpen(false)}
        title={t.auth.register.termsModalTitle}
        footer={
          <Button
            variant="primary"
            onClick={() => {
              setAgreeTerms(true);
              setTermsOpen(false);
            }}
          >
            {t.common.confirm}
          </Button>
        }
      >
        <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
          {t.auth.register.termsModalBody}
        </p>
      </Modal>
    </AuthLayout>
  );
};
