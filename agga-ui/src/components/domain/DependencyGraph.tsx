import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Box,
  CheckCircle2,
  Code2,
  GitBranch,
  Image as ImageIcon,
  Music,
  Trash2,
} from 'lucide-react';
import { AlertBanner, Badge, Button, Card } from '../ui';
import { useLanguage } from '../../context/LanguageContext';
import type { Asset, AssetDependency } from '../../types/agga';

interface DependencyGraphProps {
  assets: Asset[];
  dependencies: AssetDependency[];
  canManage?: boolean;
  onRequestDeleteAsset?: (asset: Asset) => void;
  onDeleteDependency?: (depId: string) => void;
}

export const DependencyGraph: React.FC<DependencyGraphProps> = ({
  assets,
  dependencies,
  canManage = false,
  onRequestDeleteAsset,
  onDeleteDependency,
}) => {
  const { t, localize } = useLanguage();
  const d = t.pm.assetsHub.dependencies;
  const [selectedAssetId, setSelectedAssetId] = useState<string>(assets[0]?.id ?? '');

  const activeAsset = assets.find((a) => a.id === selectedAssetId) ?? assets[0];

  /* Arrange nodes cleanly in a responsive grid-like SVG canvas */
  const nodePositions = useMemo(() => {
    const map = new Map<string, { x: number; y: number }>();
    const cols = Math.min(3, Math.max(1, assets.length));
    assets.forEach((asset, idx) => {
      const col = idx % cols;
      const row = Math.floor(idx / cols);
      const x = cols === 1 ? 340 : 120 + col * 230;
      const y = 70 + row * 125;
      map.set(asset.id, { x, y });
    });
    return map;
  }, [assets]);

  const svgHeight = Math.max(220, Math.ceil(assets.length / 3) * 130 + 60);

  const dependsOn = useMemo(() => {
    if (!activeAsset) return [];
    return dependencies
      .filter((dep) => dep.sourceAssetId === activeAsset.id)
      .map((dep) => ({ dep, asset: assets.find((a) => a.id === dep.targetAssetId) }))
      .filter((item): item is { dep: AssetDependency; asset: Asset } => Boolean(item.asset));
  }, [activeAsset, dependencies, assets]);

  const usedBy = useMemo(() => {
    if (!activeAsset) return [];
    return dependencies
      .filter((dep) => dep.targetAssetId === activeAsset.id)
      .map((dep) => ({ dep, asset: assets.find((a) => a.id === dep.sourceAssetId) }))
      .filter((item): item is { dep: AssetDependency; asset: Asset } => Boolean(item.asset));
  }, [activeAsset, dependencies, assets]);

  const iconForType = (type: Asset['fileType']) => {
    switch (type) {
      case '3d_model':
        return <Box className="h-4 w-4 text-[var(--brand-primary)]" />;
      case 'code':
        return <Code2 className="h-4 w-4 text-[var(--brand-cyan)]" />;
      case 'audio':
        return <Music className="h-4 w-4 text-[var(--brand-teal)]" />;
      case 'image':
        return <ImageIcon className="h-4 w-4 text-indigo-500" />;
    }
  };

  if (assets.length === 0) {
    return (
      <Card className="text-center py-10 text-sm text-[var(--text-muted)]">
        {t.common.noResults}
      </Card>
    );
  }

  return (
    <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
      {/* Interactive SVG Graph Canvas */}
      <Card padding="none" className="xl:col-span-8 overflow-hidden">
        <div className="px-5 py-3.5 border-b border-[var(--border-subtle)] flex items-center justify-between gap-2 bg-[var(--bg-subtle)]/50">
          <div className="flex items-center gap-2">
            <GitBranch className="h-4 w-4 text-[var(--brand-primary)]" />
            <span className="text-sm font-semibold text-[var(--text-primary)]">{d.title}</span>
          </div>
          <Badge variant="neutral">
            {dependencies.length} {t.pm.assetsHub.tabDependencies}
          </Badge>
        </div>

        <div className="p-4 overflow-x-auto bg-[var(--bg-canvas)]/60">
          <svg
            viewBox={`0 0 700 ${svgHeight}`}
            className="w-full min-w-[540px] h-auto"
            role="img"
            aria-label={d.title}
          >
            <defs>
              <marker
                id="depArrow"
                viewBox="0 0 10 10"
                refX="8"
                refY="5"
                markerWidth="6"
                markerHeight="6"
                orient="auto-start-reverse"
              >
                <path d="M 0 1 L 10 5 L 0 9 z" fill="#0891b2" />
              </marker>
              <marker
                id="depArrowActive"
                viewBox="0 0 10 10"
                refX="8"
                refY="5"
                markerWidth="7"
                markerHeight="7"
                orient="auto-start-reverse"
              >
                <path d="M 0 1 L 10 5 L 0 9 z" fill="#1d4ed8" />
              </marker>
            </defs>

            {/* Edges */}
            {dependencies.map((dep) => {
              const from = nodePositions.get(dep.sourceAssetId);
              const to = nodePositions.get(dep.targetAssetId);
              if (!from || !to) return null;
              const isRelated =
                activeAsset &&
                (dep.sourceAssetId === activeAsset.id || dep.targetAssetId === activeAsset.id);
              const midX = (from.x + to.x) / 2;
              const midY = (from.y + to.y) / 2 - 22;
              return (
                <g key={dep.id}>
                  <path
                    d={`M ${from.x} ${from.y} Q ${midX} ${midY} ${to.x} ${to.y}`}
                    fill="none"
                    stroke={isRelated ? '#1d4ed8' : '#64748b'}
                    strokeOpacity={isRelated ? 0.95 : 0.4}
                    strokeWidth={isRelated ? 2.5 : 1.5}
                    strokeDasharray={isRelated ? undefined : '5 4'}
                    markerEnd={isRelated ? 'url(#depArrowActive)' : 'url(#depArrow)'}
                  />
                </g>
              );
            })}

            {/* Nodes */}
            {assets.map((asset) => {
              const pos = nodePositions.get(asset.id);
              if (!pos) return null;
              const isSelected = activeAsset?.id === asset.id;
              const hasDependents = dependencies.some((dep) => dep.targetAssetId === asset.id);
              return (
                <g
                  key={asset.id}
                  transform={`translate(${pos.x - 86}, ${pos.y - 30})`}
                  onClick={() => setSelectedAssetId(asset.id)}
                  className="cursor-pointer"
                >
                  <rect
                    width="172"
                    height="60"
                    rx="12"
                    fill="var(--bg-surface)"
                    stroke={
                      isSelected
                        ? 'var(--brand-primary)'
                        : hasDependents
                        ? 'var(--status-warning)'
                        : 'var(--border-default)'
                    }
                    strokeWidth={isSelected ? 2.5 : 1.4}
                  />
                  <text
                    x="86"
                    y="25"
                    textAnchor="middle"
                    fill="var(--text-primary)"
                    fontSize="11"
                    fontWeight="600"
                    fontFamily="JetBrains Mono, monospace"
                  >
                    {asset.name.length > 20 ? `${asset.name.slice(0, 18)}…` : asset.name}
                  </text>
                  <text
                    x="86"
                    y="44"
                    textAnchor="middle"
                    fill="var(--text-muted)"
                    fontSize="10"
                  >
                    {asset.currentVersion} • {t.assetTypes[asset.fileType]}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>
      </Card>

      {/* Node Inspector & Delete Risk Panel */}
      <Card className="xl:col-span-4 flex flex-col justify-between gap-4">
        {activeAsset && (
          <div className="space-y-4">
            <div className="flex items-start gap-3">
              <div className="h-10 w-10 rounded-xl bg-[var(--bg-subtle)] flex items-center justify-center shrink-0">
                {iconForType(activeAsset.fileType)}
              </div>
              <div className="min-w-0">
                <p className="text-sm font-bold text-[var(--text-primary)] truncate">
                  {localize(activeAsset.displayName)}
                </p>
                <p className="text-xs font-mono text-[var(--text-muted)] truncate">
                  {activeAsset.name} • {activeAsset.currentVersion}
                </p>
              </div>
            </div>

            {/* Delete Risk Status */}
            {usedBy.length > 0 ? (
              <AlertBanner tone="warning" title={d.riskAlertTitle}>
                {d.riskAlertBody} ({usedBy.length})
              </AlertBanner>
            ) : (
              <AlertBanner tone="success">
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
                  {d.safeToDelete}
                </span>
              </AlertBanner>
            )}

            {/* Depends On */}
            <div>
              <p className="text-xs font-semibold text-[var(--text-muted)] mb-2">
                {d.dependsOnLabel}
              </p>
              {dependsOn.length === 0 ? (
                <p className="text-xs text-[var(--text-muted)]">—</p>
              ) : (
                <ul className="space-y-2">
                  {dependsOn.map(({ dep, asset }) => (
                    <li
                      key={dep.id}
                      className="flex items-center justify-between gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-2 text-xs"
                    >
                      <div className="min-w-0">
                        <p className="font-mono font-medium text-[var(--text-primary)] truncate">
                          {asset.name}
                        </p>
                        <p className="text-[11px] text-[var(--text-muted)]">
                          {d.types[dep.type]}
                        </p>
                      </div>
                      {canManage && onDeleteDependency && (
                        <button
                          type="button"
                          onClick={() => onDeleteDependency(dep.id)}
                          className="text-[var(--text-muted)] hover:text-[var(--status-danger)] cursor-pointer p-1"
                          aria-label={t.common.delete}
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      )}
                    </li>
                  ))}
                </ul>
              )}
            </div>

            {/* Referenced By */}
            <div>
              <p className="text-xs font-semibold text-[var(--text-muted)] mb-2">
                {d.usedByLabel}
              </p>
              {usedBy.length === 0 ? (
                <p className="text-xs text-[var(--text-muted)]">—</p>
              ) : (
                <ul className="space-y-2">
                  {usedBy.map(({ dep, asset }) => (
                    <li
                      key={dep.id}
                      className="flex items-center justify-between gap-2 rounded-xl border border-[var(--status-warning-border)] bg-[var(--status-warning-bg)]/50 px-3 py-2 text-xs"
                    >
                      <div className="min-w-0">
                        <p className="font-mono font-medium text-[var(--text-primary)] truncate">
                          {asset.name}
                        </p>
                        <p className="text-[11px] text-[var(--text-secondary)]">
                          {d.types[dep.type]}
                        </p>
                      </div>
                      <AlertTriangle className="h-3.5 w-3.5 text-[var(--status-warning)] shrink-0" />
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        )}

        {canManage && activeAsset && onRequestDeleteAsset && (
          <Button
            variant={usedBy.length > 0 ? 'danger' : 'outline'}
            fullWidth
            leftIcon={<AlertTriangle className="h-4 w-4" />}
            onClick={() => onRequestDeleteAsset(activeAsset)}
          >
            {d.checkDeleteRiskBtn}
          </Button>
        )}
      </Card>
    </div>
  );
};
