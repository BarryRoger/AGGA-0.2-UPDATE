import React from 'react';
import { AlertTriangle, CheckCircle2 } from 'lucide-react';
import { AlertBanner, Badge, Button, Modal } from '../ui';
import { useLanguage } from '../../context/LanguageContext';
import type { Asset } from '../../types/agga';

interface DeleteRiskModalProps {
  asset: Asset | null;
  dependentAssets: Asset[];
  open: boolean;
  onClose: () => void;
  onConfirmDelete: (assetId: string) => void;
}

export const DeleteRiskModal: React.FC<DeleteRiskModalProps> = ({
  asset,
  dependentAssets,
  open,
  onClose,
  onConfirmDelete,
}) => {
  const { t, localize } = useLanguage();
  const d = t.pm.assetsHub.dependencies;

  if (!asset) return null;
  const hasRisk = dependentAssets.length > 0;

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={hasRisk ? d.riskAlertTitle : `${t.common.delete}: ${asset.name}`}
      subtitle={`${localize(asset.displayName)} (${asset.currentVersion})`}
      size="md"
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>
            {t.common.cancel}
          </Button>
          <Button
            variant="danger"
            onClick={() => {
              onConfirmDelete(asset.id);
              onClose();
            }}
          >
            {hasRisk ? d.confirmForceDelete : t.common.delete}
          </Button>
        </>
      }
    >
      <div className="space-y-4">
        {hasRisk ? (
          <>
            <AlertBanner tone="danger" title={d.riskAlertTitle}>
              {d.riskAlertBody}
            </AlertBanner>

            <ul className="space-y-2">
              {dependentAssets.map((depAsset) => (
                <li
                  key={depAsset.id}
                  className="flex items-center justify-between gap-2 rounded-xl border border-[var(--status-danger-border)] bg-[var(--status-danger-bg)]/40 px-3.5 py-2.5 text-xs"
                >
                  <div className="min-w-0">
                    <p className="font-mono font-semibold text-[var(--text-primary)] truncate">
                      {depAsset.name}
                    </p>
                    <p className="text-[var(--text-secondary)] truncate">
                      {localize(depAsset.displayName)}
                    </p>
                  </div>
                  <Badge variant="danger">
                    <AlertTriangle className="h-3 w-3" /> {depAsset.currentVersion}
                  </Badge>
                </li>
              ))}
            </ul>
          </>
        ) : (
          <AlertBanner tone="success">
            <span className="inline-flex items-center gap-1.5">
              <CheckCircle2 className="h-4 w-4 shrink-0" />
              {d.safeToDelete}
            </span>
          </AlertBanner>
        )}
      </div>
    </Modal>
  );
};
