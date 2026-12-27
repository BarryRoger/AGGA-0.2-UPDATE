import React from 'react';
import { ShieldCheck, Users } from 'lucide-react';
import { AlertBanner, Badge, Card, Switch } from '../../components/ui';
import { useLanguage } from '../../context/LanguageContext';
import { usePrototypeSession } from '../../context/PrototypeSessionContext';
import { useToast } from '../../context/ToastContext';

export const AdminRolesSection: React.FC = () => {
  const { t, localize } = useLanguage();
  const { platformRoles, toggleRolePermission } = usePrototypeSession();
  const { showToast } = useToast();
  const ar = t.admin.roles;

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold text-[var(--text-primary)]">{ar.title}</h1>
        <p className="text-sm text-[var(--text-secondary)] mt-1">{ar.subtitle}</p>
      </div>

      <AlertBanner tone="info">{ar.adminProtectedNote}</AlertBanner>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {platformRoles.map((role) => {
          const isSystemAdmin = role.code === 'system_admin';
          return (
            <Card key={role.id} className="flex flex-col justify-between gap-5">
              <div className="space-y-4">
                <div className="flex items-start justify-between gap-2">
                  <div className="h-10 w-10 rounded-xl bg-[var(--brand-primary-soft)] text-[var(--brand-primary)] flex items-center justify-center shrink-0">
                    <ShieldCheck className="h-5 w-5" />
                  </div>
                  <Badge variant={isSystemAdmin ? 'brand' : role.code === 'project_manager' ? 'cyan' : 'neutral'}>
                    <Users className="h-3 w-3" /> {role.usersCount} {ar.usersAssigned}
                  </Badge>
                </div>

                <div>
                  <h2 className="text-lg font-bold text-[var(--text-primary)]">
                    {localize(role.name)}
                  </h2>
                  <p className="text-xs text-[var(--text-secondary)] mt-1.5 leading-relaxed">
                    {localize(role.description)}
                  </p>
                </div>

                <div className="pt-3 border-t border-[var(--border-subtle)] space-y-2.5">
                  <p className="text-xs font-semibold text-[var(--text-muted)]">
                    {ar.permissionsHeader}
                  </p>
                  {role.permissions.map((perm) => (
                    <div
                      key={perm.id}
                      className="flex items-center justify-between gap-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-2.5"
                    >
                      <span className="text-xs text-[var(--text-primary)] leading-snug">
                        {localize(perm.label)}
                      </span>
                      <Switch
                        checked={perm.enabled}
                        disabled={isSystemAdmin}
                        onChange={() => {
                          toggleRolePermission(role.id, perm.id);
                          showToast(ar.updatedToast, 'success');
                        }}
                      />
                    </div>
                  ))}
                </div>
              </div>
            </Card>
          );
        })}
      </div>
    </div>
  );
};
