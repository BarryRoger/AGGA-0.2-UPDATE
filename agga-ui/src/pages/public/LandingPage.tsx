import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  Box,
  CheckCircle2,
  CheckSquare,
  Code2,
  Eye,
  FolderKanban,
  GitBranch,
  Image as ImageIcon,
  Layers,
  Music,
  ShieldAlert,
  Sparkles,
  Users,
} from 'lucide-react';
import { PublicNavbar } from '../../components/layout/PublicNavbar';
import { PublicFooter } from '../../components/layout/PublicFooter';
import { Badge, Button, Card } from '../../components/ui';
import { useLanguage } from '../../context/LanguageContext';

type ShowcaseFormatKey = 'model3d' | 'code' | 'audio' | 'image';

export const LandingPage: React.FC = () => {
  const { t, isRtl } = useLanguage();
  const ArrowIcon = isRtl ? ArrowLeft : ArrowRight;
  const [activeFormat, setActiveFormat] = useState<ShowcaseFormatKey>('model3d');

  const featureIcons: Record<string, React.ReactNode> = {
    projects: <FolderKanban className="h-5 w-5" />,
    teams: <Users className="h-5 w-5" />,
    tasks: <CheckSquare className="h-5 w-5" />,
    assets: <Layers className="h-5 w-5" />,
    preview: <Eye className="h-5 w-5" />,
    dependencies: <GitBranch className="h-5 w-5" />,
    'ai-search': <Sparkles className="h-5 w-5" />,
  };

  const formatCards: {
    key: ShowcaseFormatKey;
    icon: React.ReactNode;
    accentBg: string;
  }[] = [
    {
      key: 'model3d',
      icon: <Box className="h-4 w-4 text-[var(--brand-primary)]" />,
      accentBg: 'bg-[var(--brand-primary-soft)]',
    },
    {
      key: 'code',
      icon: <Code2 className="h-4 w-4 text-[var(--brand-cyan)]" />,
      accentBg: 'bg-[var(--brand-cyan-soft)]',
    },
    {
      key: 'audio',
      icon: <Music className="h-4 w-4 text-[var(--brand-teal)]" />,
      accentBg: 'bg-[var(--brand-teal-soft)]',
    },
    {
      key: 'image',
      icon: <ImageIcon className="h-4 w-4 text-indigo-500 dark:text-indigo-400" />,
      accentBg: 'bg-indigo-500/15',
    },
  ];

  const activeFormatInfo = t.landing.hero.previewFormats[activeFormat];

  return (
    <div className="min-h-screen flex flex-col bg-[var(--bg-canvas)]">
      <PublicNavbar />

      <main className="flex-1">
        {/* Hero Section with Subtle Tech Grid */}
        <section className="relative overflow-hidden border-b border-[var(--border-subtle)]">
          {/* Subtle Tech Grid Background */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 opacity-[0.045] dark:opacity-[0.065]"
            style={{
              backgroundImage:
                'linear-gradient(to right, var(--brand-cyan) 1px, transparent 1px), linear-gradient(to bottom, var(--brand-cyan) 1px, transparent 1px)',
              backgroundSize: '36px 36px',
              maskImage: 'radial-gradient(ellipse 75% 70% at 50% 35%, #000 35%, transparent 100%)',
              WebkitMaskImage:
                'radial-gradient(ellipse 75% 70% at 50% 35%, #000 35%, transparent 100%)',
            }}
          />

          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-32 start-1/2 -translate-x-1/2 h-96 w-[42rem] rounded-full bg-[var(--brand-primary-soft)] blur-3xl opacity-70"
          />

          <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 lg:py-20">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
              {/* Text Column */}
              <div className="lg:col-span-6 space-y-6 animate-fade-in">
                <Badge variant="brand" dot className="border-[var(--brand-primary)]/30">
                  {t.landing.hero.badge}
                </Badge>

                <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-[var(--text-primary)] leading-[1.2] tracking-tight">
                  {t.landing.hero.titleStart}
                  <span className="agga-gradient-text">{t.landing.hero.titleHighlight}</span>
                  {t.landing.hero.titleEnd}
                </h1>

                <p className="text-base sm:text-lg text-[var(--text-secondary)] leading-relaxed max-w-xl">
                  {t.landing.hero.subtitle}
                </p>

                <ul className="space-y-2.5 pt-1">
                  {t.landing.hero.valuePoints.map((point) => (
                    <li
                      key={point}
                      className="flex items-center gap-2.5 text-sm text-[var(--text-primary)]"
                    >
                      <CheckCircle2 className="h-4 w-4 text-[var(--brand-teal)] shrink-0" />
                      <span>{point}</span>
                    </li>
                  ))}
                </ul>

                <div className="flex flex-wrap items-center gap-3 pt-2">
                  <Link to="/register">
                    <Button variant="primary" size="lg" rightIcon={<ArrowIcon className="h-4 w-4" />}>
                      {t.landing.hero.ctaPrimary}
                    </Button>
                  </Link>
                  <Link to="/login">
                    <Button variant="outline" size="lg">
                      {t.landing.hero.ctaSecondary}
                    </Button>
                  </Link>
                </div>
              </div>

              {/* Conceptual Product Capability Showcase Card (No private project stats) */}
              <div className="lg:col-span-6 animate-fade-in">
                <div className="rounded-2xl border border-[var(--border-default)] bg-[var(--bg-surface)] shadow-[var(--shadow-lg)] overflow-hidden">
                  {/* Card Header */}
                  <div className="px-4 py-3 border-b border-[var(--border-subtle)] bg-[var(--bg-subtle)]/75 flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="h-2.5 w-2.5 rounded-full bg-rose-400" />
                      <span className="h-2.5 w-2.5 rounded-full bg-amber-400" />
                      <span className="h-2.5 w-2.5 rounded-full bg-emerald-400" />
                      <span className="ms-2 text-xs font-semibold text-[var(--text-primary)] truncate">
                        {t.landing.hero.previewHeader}
                      </span>
                    </div>
                    <Badge variant="cyan" dot>
                      {t.landing.hero.previewBadge}
                    </Badge>
                  </div>

                  {/* Card Body */}
                  <div className="p-5 space-y-4">
                    {/* Supported Formats Selector */}
                    <div className="space-y-2.5">
                      <p className="text-xs font-semibold text-[var(--text-muted)]">
                        {t.landing.hero.previewFormatsTitle}
                      </p>
                      <div className="grid grid-cols-2 gap-2.5">
                        {formatCards.map((item) => {
                          const info = t.landing.hero.previewFormats[item.key];
                          const isSelected = activeFormat === item.key;
                          return (
                            <button
                              key={item.key}
                              type="button"
                              onClick={() => setActiveFormat(item.key)}
                              className={[
                                'text-start rounded-xl border p-3 transition-all duration-150 cursor-pointer flex items-center gap-2.5',
                                isSelected
                                  ? 'border-[var(--brand-primary)] bg-[var(--brand-primary-soft)]/50 shadow-[var(--shadow-xs)]'
                                  : 'border-[var(--border-subtle)] bg-[var(--bg-canvas)]/75 hover:border-[var(--border-default)]',
                              ].join(' ')}
                            >
                              <span
                                className={`h-9 w-9 rounded-lg ${item.accentBg} flex items-center justify-center shrink-0`}
                              >
                                {item.icon}
                              </span>
                              <div className="min-w-0">
                                <p className="text-xs font-semibold text-[var(--text-primary)] truncate">
                                  {info.label}
                                </p>
                                <p className="text-[11px] font-mono text-[var(--text-muted)] truncate">
                                  {info.ext}
                                </p>
                              </div>
                            </button>
                          );
                        })}
                      </div>

                      {/* Concise Dynamic Format Highlight Strip */}
                      <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3.5 py-2.5 flex items-center justify-between gap-2 text-xs">
                        <span className="text-[var(--text-secondary)] leading-snug">
                          {activeFormatInfo.desc}
                        </span>
                        <Badge variant="brand">{activeFormatInfo.ext}</Badge>
                      </div>
                    </div>

                    {/* Connected AGGA Pipeline Flow */}
                    <div className="space-y-2 pt-1">
                      <p className="text-xs font-semibold text-[var(--text-muted)]">
                        {t.landing.hero.previewPipelineTitle}
                      </p>
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                        {t.landing.hero.previewPipeline.map((step, idx) => (
                          <div
                            key={step}
                            className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2.5 py-2 text-center"
                          >
                            <span className="text-[10px] font-mono font-bold text-[var(--brand-cyan)]">
                              0{idx + 1}
                            </span>
                            <p className="text-[11px] font-semibold text-[var(--text-primary)] mt-0.5 truncate">
                              {step}
                            </p>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Illustrative Dependency Protection Highlight */}
                    <div className="rounded-xl border border-[var(--status-info-border)] bg-[var(--status-info-bg)] px-3.5 py-2.5 flex items-center gap-2.5">
                      <ShieldAlert className="h-4 w-4 text-[var(--status-info)] shrink-0" />
                      <p className="text-xs text-[var(--text-primary)] leading-snug">
                        {t.landing.hero.previewAlert}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 7 Platform Features Section */}
        <section id="features" className="py-12 sm:py-16">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="max-w-2xl mb-9">
              <Badge variant="cyan">{t.landing.features.eyebrow}</Badge>
              <h2 className="text-2xl sm:text-3xl font-bold text-[var(--text-primary)] mt-3">
                {t.landing.features.title}
              </h2>
              <p className="text-sm sm:text-base text-[var(--text-secondary)] mt-2.5 leading-relaxed">
                {t.landing.features.subtitle}
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {t.landing.features.items.map((feature, index) => {
                const isLastWide = index === t.landing.features.items.length - 1;
                return (
                  <Card
                    key={feature.id}
                    hoverable
                    className={
                      isLastWide
                        ? 'sm:col-span-2 lg:col-span-3 lg:flex lg:items-center lg:gap-5 !border-[var(--brand-primary)]/30 bg-gradient-to-r from-[var(--brand-primary-soft)]/50 via-[var(--bg-surface)] to-[var(--brand-teal-soft)]/50'
                        : ''
                    }
                  >
                    <div
                      className={`h-11 w-11 rounded-xl flex items-center justify-center shrink-0 ${
                        isLastWide
                          ? 'agga-gradient text-white shadow-[var(--shadow-sm)] mb-3.5 lg:mb-0'
                          : 'bg-[var(--brand-primary-soft)] text-[var(--brand-primary)] mb-3.5'
                      }`}
                    >
                      {featureIcons[feature.id]}
                    </div>
                    <div>
                      <h3 className="text-base font-semibold text-[var(--text-primary)]">
                        {feature.title}
                      </h3>
                      <p className="text-sm text-[var(--text-secondary)] mt-1.5 leading-relaxed">
                        {feature.description}
                      </p>
                    </div>
                  </Card>
                );
              })}
            </div>
          </div>
        </section>

        {/* How AGGA Works Section */}
        <section
          id="how-it-works"
          className="py-12 sm:py-16 border-t border-[var(--border-subtle)] bg-[var(--bg-surface)]"
        >
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="max-w-2xl mb-9">
              <Badge variant="brand">{t.landing.workflow.eyebrow}</Badge>
              <h2 className="text-2xl sm:text-3xl font-bold text-[var(--text-primary)] mt-3">
                {t.landing.workflow.title}
              </h2>
              <p className="text-sm sm:text-base text-[var(--text-secondary)] mt-2.5 leading-relaxed">
                {t.landing.workflow.subtitle}
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {t.landing.workflow.steps.map((step) => (
                <div
                  key={step.num}
                  className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-5 flex flex-col justify-between"
                >
                  <div>
                    <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl agga-gradient text-white text-xs font-mono font-bold mb-3.5">
                      {step.num}
                    </span>
                    <h3 className="text-base font-semibold text-[var(--text-primary)]">
                      {step.title}
                    </h3>
                    <p className="text-sm text-[var(--text-secondary)] mt-2 leading-relaxed">
                      {step.description}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>

      <PublicFooter />
    </div>
  );
};
