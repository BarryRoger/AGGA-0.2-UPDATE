import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, Lock } from 'lucide-react';
import { AuthLayout } from '../../components/layout/AuthLayout';
import { AlertBanner, Button, Input } from '../../components/ui';
import { useLanguage } from '../../context/LanguageContext';
import { useToast } from '../../context/ToastContext';

export const ResetPasswordPage: React.FC = () => {
  const { t } = useLanguage();
  const { showToast } = useToast();

  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [done, setDone] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const next: Record<string, string> = {};
    if (password.length < 8) next.password = t.auth.register.errors.passwordShort;
    if (password !== confirm) next.confirm = t.auth.register.errors.passwordMismatch;
    setErrors(next);
    if (Object.keys(next).length > 0) return;

    setDone(true);
    showToast(t.auth.resetPassword.successTitle, 'success');
  };

  return (
    <AuthLayout
      title={t.auth.resetPassword.title}
      subtitle={t.auth.resetPassword.subtitle}
      optionalDemoBadge
    >
      <div className="space-y-4">
        <AlertBanner tone="warning" title={t.auth.optionalFlowTitle}>
          {t.auth.optionalFlowDesc}
        </AlertBanner>

        {!done ? (
          <form onSubmit={handleSubmit} className="space-y-4" noValidate>
            <Input
              type="password"
              label={t.auth.resetPassword.newPasswordLabel}
              placeholder={t.auth.register.passwordPlaceholder}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              error={errors.password}
              startIcon={<Lock className="h-4 w-4" />}
              autoComplete="new-password"
            />
            <Input
              type="password"
              label={t.auth.resetPassword.confirmLabel}
              placeholder={t.auth.register.confirmPasswordPlaceholder}
              value={confirm}
              onChange={(e) => setConfirm(e.target.value)}
              error={errors.confirm}
              startIcon={<Lock className="h-4 w-4" />}
              autoComplete="new-password"
            />
            <Button type="submit" variant="primary" fullWidth size="lg">
              {t.auth.resetPassword.submitBtn}
            </Button>
          </form>
        ) : (
          <div className="space-y-4 animate-fade-in">
            <div className="flex flex-col items-center text-center rounded-2xl border border-[var(--status-success-border)] bg-[var(--status-success-bg)] p-5">
              <CheckCircle2 className="h-8 w-8 text-[var(--status-success)] mb-2" />
              <p className="text-sm font-semibold text-[var(--text-primary)]">
                {t.auth.resetPassword.successTitle}
              </p>
              <p className="text-xs text-[var(--text-secondary)] mt-1">
                {t.auth.resetPassword.successDesc}
              </p>
            </div>
            <Link to="/login" className="block">
              <Button variant="primary" fullWidth size="lg">
                {t.auth.resetPassword.goToLoginBtn}
              </Button>
            </Link>
          </div>
        )}
      </div>
    </AuthLayout>
  );
};
