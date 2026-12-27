import React from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2 } from 'lucide-react';
import { AuthLayout } from '../../components/layout/AuthLayout';
import { AlertBanner, Button } from '../../components/ui';
import { useLanguage } from '../../context/LanguageContext';

export const VerifyEmailSuccessPage: React.FC = () => {
  const { t } = useLanguage();

  return (
    <AuthLayout
      title={t.auth.verifySuccess.title}
      subtitle={t.auth.verifySuccess.subtitle}
      optionalDemoBadge
    >
      <div className="space-y-5">
        <div className="flex flex-col items-center text-center rounded-2xl border border-[var(--status-success-border)] bg-[var(--status-success-bg)] p-6">
          <div className="h-14 w-14 rounded-full bg-[var(--status-success)]/15 text-[var(--status-success)] flex items-center justify-center mb-3">
            <CheckCircle2 className="h-8 w-8" />
          </div>
          <p className="text-sm font-semibold text-[var(--text-primary)]">
            {t.auth.verifySuccess.title}
          </p>
        </div>

        <AlertBanner tone="warning" title={t.auth.optionalFlowTitle}>
          {t.auth.optionalFlowDesc}
        </AlertBanner>

        <Link to="/login" className="block">
          <Button variant="primary" fullWidth size="lg">
            {t.auth.verifySuccess.goToLoginBtn}
          </Button>
        </Link>
      </div>
    </AuthLayout>
  );
};
