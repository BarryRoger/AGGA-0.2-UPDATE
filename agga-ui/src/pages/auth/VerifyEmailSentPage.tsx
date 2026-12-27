import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { CheckCircle2, MailCheck, RefreshCw } from 'lucide-react';
import { AuthLayout } from '../../components/layout/AuthLayout';
import { AlertBanner, Button } from '../../components/ui';
import { useLanguage } from '../../context/LanguageContext';
import { useToast } from '../../context/ToastContext';

export const VerifyEmailSentPage: React.FC = () => {
  const { t } = useLanguage();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const state = location.state as { email?: string } | null;
  const targetEmail = state?.email || 'developer@agga-demo.io';

  const [resentCount, setResentCount] = useState(0);

  const handleResend = () => {
    setResentCount((c) => c + 1);
    showToast(t.auth.verifySent.resentToast, 'info');
  };

  return (
    <AuthLayout
      title={t.auth.verifySent.title}
      subtitle={t.auth.verifySent.subtitle}
      optionalDemoBadge
    >
      <div className="space-y-5">
        <div className="flex flex-col items-center text-center rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)]/60 p-6">
          <div className="h-14 w-14 rounded-2xl bg-[var(--brand-primary-soft)] text-[var(--brand-primary)] flex items-center justify-center mb-3">
            <MailCheck className="h-7 w-7" />
          </div>
          <p className="text-sm font-mono font-semibold text-[var(--text-primary)]">
            {targetEmail}
          </p>
          <p className="text-xs text-[var(--text-secondary)] mt-2 leading-relaxed">
            {t.auth.verifySent.hint}
          </p>
        </div>

        <AlertBanner tone="warning" title={t.auth.optionalFlowTitle}>
          {t.auth.optionalFlowDesc}
        </AlertBanner>

        <div className="space-y-2.5">
          <Button
            variant="primary"
            fullWidth
            size="lg"
            leftIcon={<CheckCircle2 className="h-4 w-4" />}
            onClick={() => navigate('/verify-email-success')}
          >
            {t.auth.verifySent.simulateVerifyBtn}
          </Button>

          <Button
            variant="outline"
            fullWidth
            leftIcon={<RefreshCw className="h-4 w-4" />}
            onClick={handleResend}
          >
            {t.auth.verifySent.resendBtn}
            {resentCount > 0 ? ` (${resentCount})` : ''}
          </Button>
        </div>

        <div className="text-center pt-1">
          <Link
            to="/login"
            className="text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--brand-primary)] hover:underline"
          >
            {t.auth.verifySent.backToLogin}
          </Link>
        </div>
      </div>
    </AuthLayout>
  );
};
