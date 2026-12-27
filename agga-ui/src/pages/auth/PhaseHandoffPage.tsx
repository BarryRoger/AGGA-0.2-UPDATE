import React from 'react';
import { Link, useParams } from 'react-router-dom';
import { FolderKanban, ShieldCheck, Users } from 'lucide-react';
import { PublicNavbar } from '../../components/layout/PublicNavbar';
import { Badge, Button, Card } from '../../components/ui';
import { useLanguage } from '../../context/LanguageContext';
import { usePrototypeSession } from '../../context/PrototypeSessionContext';

interface PhaseHandoffPageProps {
  target: 'admin' | 'pm' | 'member';
}

/* Temporary routing confirmation cards for upcoming phases (Phase 4 PM, Phase 5 Member, Phase 6 Admin) */
export const PhaseHandoffPage: React.FC<PhaseHandoffPageProps> = ({ target }) => {
  const { t, localize } = useLanguage();
  const { currentUser, projects } = usePrototypeSession();
  const { projectId } = useParams();

  const openedProject = projectId ? projects.find((p) => p.id === projectId) : undefined;

  const config = {
    admin: {
      icon: <ShieldCheck className="h-7 w-7" />,
      badge: t.auth.handoff.adminBadge,
      badgeVariant: 'neutral' as const,
      roleBadge: `${localize(currentUser.fullName)} (${t.roles.system_admin})`,
      title: t.auth.handoff.adminTitle,
      desc: t.auth.handoff.adminDesc,
      primaryTo: '/login',
      primaryLabel: t.auth.handoff.backToLogin,
    },
    pm: {
      icon: <FolderKanban className="h-7 w-7" />,
      badge: t.auth.handoff.pmBadge,
      badgeVariant: 'brand' as const,
      roleBadge: `${openedProject ? localize(openedProject.name) : 'Project'} — ${t.roles.project_manager}`,
      title: t.auth.handoff.pmTitle,
      desc: t.auth.handoff.pmDesc,
      primaryTo: '/projects',
      primaryLabel: t.auth.handoff.backToProjects,
    },
    member: {
      icon: <Users className="h-7 w-7" />,
      badge: t.auth.handoff.memberBadge,
      badgeVariant: 'cyan' as const,
      roleBadge: `${openedProject ? localize(openedProject.name) : 'Project'} — ${t.roles.project_member}`,
      title: t.auth.handoff.memberTitle,
      desc: t.auth.handoff.memberDesc,
      primaryTo: '/projects',
      primaryLabel: t.auth.handoff.backToProjects,
    },
  }[target];

  return (
    <div className="min-h-screen flex flex-col bg-[var(--bg-canvas)]">
      <PublicNavbar />
      <main className="flex-1 flex items-center justify-center px-4 py-12">
        <Card padding="lg" className="max-w-lg w-full text-center space-y-5 animate-fade-in">
          <div className="flex justify-center">
            <div className="h-14 w-14 rounded-2xl bg-[var(--brand-primary-soft)] text-[var(--brand-primary)] flex items-center justify-center">
              {config.icon}
            </div>
          </div>

          <div className="flex flex-wrap justify-center gap-2">
            <Badge variant={config.badgeVariant} dot>
              {config.badge}
            </Badge>
            <Badge variant="cyan">{config.roleBadge}</Badge>
          </div>

          <h1 className="text-xl sm:text-2xl font-bold text-[var(--text-primary)]">
            {config.title}
          </h1>

          <p className="text-sm text-[var(--text-secondary)] leading-relaxed">{config.desc}</p>

          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <Link to={config.primaryTo}>
              <Button variant="primary">{config.primaryLabel}</Button>
            </Link>
            <Link to="/">
              <Button variant="outline">{t.auth.handoff.backToLanding}</Button>
            </Link>
          </div>
        </Card>
      </main>
    </div>
  );
};
