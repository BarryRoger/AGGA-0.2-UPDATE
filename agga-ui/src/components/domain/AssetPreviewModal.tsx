import React, { useEffect, useState } from 'react';
import {
  Check,
  Code2,
  Copy,
  Lock,
  Music,
  Pause,
  Play,
  RotateCcw,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { Badge, Button, Modal } from '../ui';
import { useLanguage } from '../../context/LanguageContext';
import { useToast } from '../../context/ToastContext';
import type { Asset } from '../../types/agga';

interface AssetPreviewModalProps {
  asset: Asset | null;
  open: boolean;
  onClose: () => void;
}

export const AssetPreviewModal: React.FC<AssetPreviewModalProps> = ({
  asset,
  open,
  onClose,
}) => {
  const { t, localize } = useLanguage();
  const { showToast } = useToast();
  const pm = t.pm.assetsHub.previewModal;

  /* Lightweight, practical preview controls */
  const [rotY, setRotY] = useState(28);
  const [rotX, setRotX] = useState(-14);
  const [wireframe, setWireframe] = useState(false);
  const [zoom, setZoom] = useState(100);
  const [playing, setPlaying] = useState(false);
  const [audioProgress, setAudioProgress] = useState(24);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!playing) return;
    const timer = window.setInterval(() => {
      setAudioProgress((prev) => (prev >= 100 ? 0 : prev + 5));
    }, 250);
    return () => window.clearInterval(timer);
  }, [playing]);

  useEffect(() => {
    setPlaying(false);
    setZoom(100);
    setWireframe(false);
    setRotX(-14);
    setRotY(28);
  }, [asset?.id, open]);

  if (!asset) return null;

  const formatSize = (kb: number) =>
    kb >= 1024 ? `${(kb / 1024).toFixed(1)} MB` : `${kb} KB`;

  const handleCopyCode = () => {
    if (asset.previewSnippet && navigator.clipboard) {
      navigator.clipboard.writeText(asset.previewSnippet).catch(() => {});
    }
    setCopied(true);
    showToast(pm.codeCopied, 'success');
    window.setTimeout(() => setCopied(false), 1800);
  };

  const waveformBars = [28, 52, 76, 94, 68, 45, 82, 100, 88, 60, 42, 74, 92, 65, 38, 55, 70, 48, 30, 22];

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={`${pm.title} — ${asset.name}`}
      subtitle={`${localize(asset.displayName)} • ${asset.currentVersion}`}
      size="xl"
      footer={
        <Button variant="outline" onClick={onClose}>
          {t.common.close}
        </Button>
      }
    >
      <div className="space-y-5">
        {/* Format-specific in-browser preview stage */}
        {asset.fileType === '3d_model' && (
          <div className="space-y-3">
            <div className="relative h-72 rounded-2xl border border-[var(--border-subtle)] bg-gradient-to-b from-slate-900 via-slate-900 to-slate-950 flex items-center justify-center overflow-hidden">
              {/* Subtle perspective grid */}
              <div
                aria-hidden="true"
                className="absolute inset-0 opacity-20"
                style={{
                  backgroundImage:
                    'linear-gradient(to right, #38bdf8 1px, transparent 1px), linear-gradient(to bottom, #38bdf8 1px, transparent 1px)',
                  backgroundSize: '28px 28px',
                }}
              />
              {/* Interactive 3D Polyhedron Mesh Stage */}
              <div
                style={{
                  transform: `perspective(700px) rotateX(${rotX}deg) rotateY(${rotY}deg) scale(${zoom / 100})`,
                  transition: 'transform 160ms ease',
                }}
                className="relative z-10 flex flex-col items-center"
              >
                <svg
                  viewBox="0 0 180 180"
                  className="h-44 w-44 drop-shadow-[0_14px_24px_rgba(6,182,212,0.28)]"
                  aria-hidden="true"
                >
                  <defs>
                    <linearGradient id="meshFaceTop" x1="0" y1="0" x2="1" y2="1">
                      <stop offset="0%" stopColor="#38bdf8" stopOpacity="0.92" />
                      <stop offset="100%" stopColor="#1d4ed8" stopOpacity="0.88" />
                    </linearGradient>
                    <linearGradient id="meshFaceLeft" x1="0" y1="0" x2="1" y2="1">
                      <stop offset="0%" stopColor="#1d4ed8" stopOpacity="0.88" />
                      <stop offset="100%" stopColor="#0f172a" stopOpacity="0.95" />
                    </linearGradient>
                    <linearGradient id="meshFaceRight" x1="0" y1="0" x2="1" y2="1">
                      <stop offset="0%" stopColor="#0d9488" stopOpacity="0.92" />
                      <stop offset="100%" stopColor="#0e7490" stopOpacity="0.9" />
                    </linearGradient>
                  </defs>

                  {/* Polyhedron shaded or wireframe facets */}
                  <polygon
                    points="90,18 148,54 90,88 32,54"
                    fill={wireframe ? 'transparent' : 'url(#meshFaceTop)'}
                    stroke="#67e8f9"
                    strokeWidth={wireframe ? '1.8' : '1.1'}
                    strokeDasharray={wireframe ? '4 3' : undefined}
                  />
                  <polygon
                    points="32,54 90,88 90,158 44,122"
                    fill={wireframe ? 'transparent' : 'url(#meshFaceLeft)'}
                    stroke="#38bdf8"
                    strokeWidth={wireframe ? '1.8' : '1.1'}
                    strokeDasharray={wireframe ? '4 3' : undefined}
                  />
                  <polygon
                    points="148,54 136,122 90,158 90,88"
                    fill={wireframe ? 'transparent' : 'url(#meshFaceRight)'}
                    stroke="#2dd4bf"
                    strokeWidth={wireframe ? '1.8' : '1.1'}
                    strokeDasharray={wireframe ? '4 3' : undefined}
                  />
                  {/* Internal triangulation edges */}
                  <line
                    x1="90"
                    y1="18"
                    x2="90"
                    y2="88"
                    stroke="#bae6fd"
                    strokeOpacity={wireframe ? '0.85' : '0.35'}
                    strokeWidth="1"
                  />
                  <line
                    x1="32"
                    y1="54"
                    x2="136"
                    y2="122"
                    stroke="#67e8f9"
                    strokeOpacity={wireframe ? '0.55' : '0.2'}
                    strokeWidth="0.9"
                    strokeDasharray="3 3"
                  />
                  {/* Mesh vertices */}
                  {[
                    [90, 18],
                    [148, 54],
                    [32, 54],
                    [90, 88],
                    [44, 122],
                    [136, 122],
                    [90, 158],
                  ].map(([cx, cy], idx) => (
                    <circle
                      key={idx}
                      cx={cx}
                      cy={cy}
                      r={wireframe ? 3.2 : 2.1}
                      fill="#67e8f9"
                    />
                  ))}
                </svg>
                <span className="mt-1 text-xs font-mono text-cyan-200/90">
                  {asset.name} ({asset.currentVersion})
                </span>
              </div>
              <div className="absolute top-3 start-3">
                <Badge variant="cyan">{pm.stage3dBadge}</Badge>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)]/60 p-3">
              <div className="flex flex-wrap items-center gap-4 text-xs">
                <label className="flex items-center gap-2 text-[var(--text-secondary)]">
                  <span>{pm.rotateY}</span>
                  <input
                    type="range"
                    min={-180}
                    max={180}
                    value={rotY}
                    onChange={(e) => setRotY(Number(e.target.value))}
                    className="w-24 accent-[var(--brand-primary)]"
                  />
                </label>
                <label className="flex items-center gap-2 text-[var(--text-secondary)]">
                  <span>{pm.rotateX}</span>
                  <input
                    type="range"
                    min={-45}
                    max={45}
                    value={rotX}
                    onChange={(e) => setRotX(Number(e.target.value))}
                    className="w-24 accent-[var(--brand-primary)]"
                  />
                </label>
              </div>
              <div className="flex items-center gap-2">
                <Button
                  size="sm"
                  variant={wireframe ? 'primary' : 'outline'}
                  onClick={() => setWireframe((w) => !w)}
                >
                  {pm.wireframe}
                </Button>
                <Button
                  size="sm"
                  variant="ghost"
                  leftIcon={<RotateCcw className="h-3.5 w-3.5" />}
                  onClick={() => {
                    setRotX(-14);
                    setRotY(28);
                    setZoom(100);
                  }}
                >
                  {pm.resetView}
                </Button>
              </div>
            </div>
          </div>
        )}

        {asset.fileType === 'code' && (
          <div className="rounded-2xl border border-[var(--border-subtle)] bg-slate-950 text-slate-100 overflow-hidden">
            <div className="px-4 py-2.5 border-b border-slate-800 flex items-center justify-between">
              <div className="flex items-center gap-2 text-xs font-mono text-cyan-300">
                <Code2 className="h-4 w-4" />
                <span>{asset.name}</span>
              </div>
              <Button
                size="sm"
                variant="ghost"
                className="!text-slate-200 hover:!bg-slate-800"
                leftIcon={copied ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
                onClick={handleCopyCode}
              >
                {pm.copyCode}
              </Button>
            </div>
            <pre
              dir="ltr"
              className="p-4 text-xs sm:text-sm font-mono overflow-x-auto leading-relaxed text-slate-200"
            >
              {(asset.previewSnippet || `// Preview snippet for ${asset.name}`)
                .split('\n')
                .map((line, i) => (
                  <div key={i} className="flex gap-4">
                    <span className="select-none text-slate-500 w-6 text-end shrink-0">
                      {i + 1}
                    </span>
                    <span>{line}</span>
                  </div>
                ))}
            </pre>
          </div>
        )}

        {asset.fileType === 'audio' && (
          <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)]/60 p-6 space-y-5">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="h-11 w-11 rounded-xl bg-[var(--brand-teal-soft)] text-[var(--brand-teal)] flex items-center justify-center">
                  <Music className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-[var(--text-primary)]">{asset.name}</p>
                  <p className="text-xs text-[var(--text-muted)]">48 kHz • Stereo WAV • 0:02.4</p>
                </div>
              </div>
              <Button
                variant="primary"
                leftIcon={playing ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
                onClick={() => setPlaying((p) => !p)}
              >
                {playing ? pm.pause : pm.play}
              </Button>
            </div>

            {/* Clean interactive waveform */}
            <div className="h-24 flex items-end justify-between gap-1.5 px-2">
              {waveformBars.map((height, idx) => {
                const barPct = ((idx + 1) / waveformBars.length) * 100;
                const active = barPct <= audioProgress;
                return (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setAudioProgress(Math.round(barPct))}
                    style={{ height: `${height}%` }}
                    className={`flex-1 rounded-full transition-colors cursor-pointer ${
                      active ? 'bg-[var(--brand-cyan)]' : 'bg-[var(--border-default)]'
                    }`}
                    aria-label={`Seek ${Math.round(barPct)}%`}
                  />
                );
              })}
            </div>
          </div>
        )}

        {asset.fileType === 'image' && (
          <div className="space-y-3">
            <div
              className="relative h-72 rounded-2xl border border-[var(--border-subtle)] flex items-center justify-center overflow-hidden"
              style={{
                backgroundColor: 'var(--bg-subtle)',
                backgroundImage:
                  'linear-gradient(45deg, var(--border-subtle) 25%, transparent 25%), linear-gradient(-45deg, var(--border-subtle) 25%, transparent 25%), linear-gradient(45deg, transparent 75%, var(--border-subtle) 75%), linear-gradient(-45deg, transparent 75%, var(--border-subtle) 75%)',
                backgroundSize: '20px 20px',
                backgroundPosition: '0 0, 0 10px, 10px -10px, -10px 0px',
              }}
            >
              <div
                style={{ transform: `scale(${zoom / 100})`, transition: 'transform 160ms ease' }}
                className="relative h-52 w-52 rounded-2xl border border-[var(--border-default)] shadow-xl overflow-hidden bg-slate-900"
              >
                {/* Procedural PBR Armor Texture Preview SVG */}
                <svg viewBox="0 0 200 200" className="w-full h-full" aria-hidden="true">
                  <defs>
                    <linearGradient id="pbrPlate" x1="0" y1="0" x2="1" y2="1">
                      <stop offset="0%" stopColor="#334155" />
                      <stop offset="48%" stopColor="#1e3a8a" />
                      <stop offset="100%" stopColor="#0f766e" />
                    </linearGradient>
                    <pattern id="pbrGrid" width="25" height="25" patternUnits="userSpaceOnUse">
                      <path
                        d="M 25 0 L 0 0 0 25"
                        fill="none"
                        stroke="#94a3b8"
                        strokeOpacity="0.22"
                        strokeWidth="1"
                      />
                    </pattern>
                  </defs>
                  <rect width="200" height="200" fill="url(#pbrPlate)" />
                  <rect width="200" height="200" fill="url(#pbrGrid)" />
                  {/* Beveled armor panels */}
                  <rect
                    x="16"
                    y="16"
                    width="168"
                    height="76"
                    rx="8"
                    fill="none"
                    stroke="#38bdf8"
                    strokeOpacity="0.45"
                    strokeWidth="2"
                  />
                  <rect
                    x="16"
                    y="108"
                    width="168"
                    height="76"
                    rx="8"
                    fill="none"
                    stroke="#2dd4bf"
                    strokeOpacity="0.45"
                    strokeWidth="2"
                  />
                  {/* Metallic rivets */}
                  {[
                    [28, 28],
                    [172, 28],
                    [28, 80],
                    [172, 80],
                    [28, 120],
                    [172, 120],
                    [28, 172],
                    [172, 172],
                  ].map(([cx, cy], idx) => (
                    <circle
                      key={idx}
                      cx={cx}
                      cy={cy}
                      r="3.5"
                      fill="#bae6fd"
                      fillOpacity="0.8"
                    />
                  ))}
                  {/* Specular sheen band */}
                  <polygon
                    points="0,40 200,0 200,28 0,68"
                    fill="#ffffff"
                    fillOpacity="0.08"
                  />
                </svg>
                <div className="absolute inset-x-0 bottom-0 bg-slate-950/75 backdrop-blur-xs px-3 py-1.5 text-center">
                  <p className="text-[11px] font-mono text-slate-100 truncate">{asset.name}</p>
                </div>
              </div>
              <div className="absolute top-3 start-3 flex gap-1.5">
                <Badge variant="brand">4096 × 4096</Badge>
                <Badge variant="cyan">PBR Albedo</Badge>
              </div>
            </div>

            <div className="flex items-center justify-between rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)]/60 px-4 py-2.5">
              <span className="text-xs font-medium text-[var(--text-secondary)]">
                {pm.zoom}: {zoom}%
              </span>
              <div className="flex items-center gap-2">
                <Button
                  size="sm"
                  variant="outline"
                  leftIcon={<ZoomOut className="h-3.5 w-3.5" />}
                  onClick={() => setZoom((z) => Math.max(60, z - 20))}
                >
                  -
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  leftIcon={<ZoomIn className="h-3.5 w-3.5" />}
                  onClick={() => setZoom((z) => Math.min(160, z + 20))}
                >
                  +
                </Button>
              </div>
            </div>
          </div>
        )}

        {/* Asset Metadata Summary */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-4 text-xs">
          <div>
            <p className="text-[var(--text-muted)]">{t.common.description}</p>
            <p className="text-[var(--text-primary)] mt-1 leading-relaxed">
              {localize(asset.description)}
            </p>
          </div>
          <div className="space-y-1.5">
            <p className="text-[var(--text-muted)]">{pm.metadata}</p>
            <p className="text-[var(--text-primary)]">
              {t.assetTypes[asset.fileType]} • {formatSize(asset.fileSizeKb)}
            </p>
            <div className="flex flex-wrap gap-1.5 pt-0.5">
              <Badge variant="brand">{asset.currentVersion}</Badge>
              {asset.lockedByUserId && (
                <Badge variant="warning">
                  <Lock className="h-3 w-3" /> {t.statuses.locked}
                </Badge>
              )}
            </div>
          </div>
          <div>
            <p className="text-[var(--text-muted)] mb-1.5">{t.common.tags}</p>
            <div className="flex flex-wrap gap-1.5">
              {asset.tags.map((tag) => (
                <Badge key={tag} variant="neutral">
                  #{tag}
                </Badge>
              ))}
            </div>
          </div>
        </div>
      </div>
    </Modal>
  );
};
