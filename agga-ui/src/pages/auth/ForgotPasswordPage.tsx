import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Mail, Send } from 'lucide-react';
import { AuthLayout } from '../../components/layout/AuthLayout';
import { AlertBanner, Button, Input } from '../../components/ui';
import { useLanguage } from '../../context/LanguageContext';

export const ForgotPasswordPage: React.FC = () => {
  const { t } = useLanguage();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [sent, setSent] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError(t.auth.register.errors.emailInvalid);
      return;
    }
    setError('');
    setSent(true);
  };

  return (
    <AuthLayout
      title={t.auth.forgotPassword.title}
      subtitle={t.auth.forgotPassword.subtitle}
      optionalDemoBadge
    >
      <div className="space-y-4">
        <AlertBanner tone="warning" title={t.auth.optionalFlowTitle}>
          {t.auth.optionalFlowDesc}
        </AlertBanner>

        {!sent ? (
          <form onSubmit={handleSubmit} className="space-y-4" noValidate>
            <Input
              type="email"
              label={t.auth.login.emailLabel}
              placeholder={t.auth.login.emailPlaceholder}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              error={error}
              startIcon={<Mail className="h-4 w-4" />}
              autoComplete="email"
            />
            <Button
              type="submit"
              variant="primary"
              fullWidth
              size="lg"
              leftIcon={<Send className="h-4 w-4" />}
            >
              {t.auth.forgotPassword.submitBtn}
            </Button>
          </form>
        ) : (
          <div className="space-y-4 animate-fade-in">
            <AlertBanner tone="success" title={t.auth.forgotPassword.sentTitle}>
              {t.auth.forgotPassword.sentDesc}
            </AlertBanner>
            <Button
              variant="primary"
              fullWidth
              size="lg"
              onClick={() => navigate('/reset-password')}
            >
              {t.auth.forgotPassword.simulateResetBtn}
            </Button>
          </div>
        )}

        <div className="text-center pt-1">
          <Link
            to="/login"
            className="text-xs font-medium text-[var(--brand-primary)] hover:underline"
          >
            {t.auth.forgotPassword.backToLogin}
          </Link>
        </div>
      </div>
    </AuthLayout>
  );
};
