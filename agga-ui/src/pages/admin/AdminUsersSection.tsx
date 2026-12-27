import React, { useMemo, useState } from 'react';
import { Ban, CheckCircle2, Clock, Eye, Search, ShieldCheck } from 'lucide-react';
import {
  AlertBanner,
  Avatar,
  Badge,
  Button,
  DataTable,
  Drawer,
  Input,
  Select,
} from '../../components/ui';
import { useLanguage } from '../../context/LanguageContext';
import { usePrototypeSession } from '../../context/PrototypeSessionContext';
import { useToast } from '../../context/ToastContext';
import type { AccountStatus, PlatformRole, User } from '../../types/agga';

export const AdminUsersSection: React.FC = () => {
  const { t, localize } = useLanguage();
  const {
    users,
    currentUser,
    projects,
    teamMembers,
    updateUserStatus,
  } = usePrototypeSession();
  const { showToast } = useToast();
  const au = t.admin.users;

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | AccountStatus>('all');
  const [roleFilter, setRoleFilter] = useState<'all' | PlatformRole>('all');
  const [selectedUserId, setSelectedUserId] = useState<string | null>(null);

  const filteredUsers = useMemo(() => {
    const q = search.trim().toLowerCase();
    return users.filter((u) => {
      if (statusFilter !== 'all' && u.status !== statusFilter) return false;
      if (roleFilter !== 'all' && u.platformRole !== roleFilter) return false;
      if (!q) return true;
      return (
        localize(u.fullName).toLowerCase().includes(q) ||
        u.email.toLowerCase().includes(q)
      );
    });
  }, [users, statusFilter, roleFilter, search, localize]);

  const selectedUser = users.find((u) => u.id === selectedUserId) ?? null;

  const selectedUserProjects = useMemo(() => {
    if (!selectedUser) return [];
    const memberships = teamMembers.filter((tm) => tm.userId === selectedUser.id);
    return memberships
      .map((tm) => ({
        role: tm.projectRole,
        project: projects.find((p) => p.teamId === tm.teamId),
      }))
      .filter((x) => Boolean(x.project));
  }, [selectedUser, teamMembers, projects]);

  const statusVariant = (st: AccountStatus) => {
    if (st === 'active') return 'success' as const;
    if (st === 'suspended') return 'danger' as const;
    return 'warning' as const;
  };

  const handleStatusChange = (userId: string, nextStatus: AccountStatus) => {
    updateUserStatus(userId, nextStatus);
    showToast(au.statusUpdatedToast, 'success');
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold text-[var(--text-primary)]">{au.title}</h1>
        <p className="text-sm text-[var(--text-secondary)] mt-1">{au.subtitle}</p>
      </div>

      {/* Search & Filters */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3.5">
        <div className="sm:w-72">
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={au.searchPlaceholder}
            startIcon={<Search className="h-4 w-4" />}
          />
        </div>
        <div className="sm:w-48">
          <Select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as 'all' | AccountStatus)}
            options={[
              { value: 'all', label: `${au.filterStatus}: ${t.common.all}` },
              { value: 'active', label: t.statuses.active },
              { value: 'pending_verification', label: t.statuses.pending_verification },
              { value: 'suspended', label: t.statuses.suspended },
            ]}
          />
        </div>
        <div className="sm:w-48">
          <Select
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value as 'all' | PlatformRole)}
            options={[
              { value: 'all', label: `${au.filterRole}: ${t.common.all}` },
              { value: 'user', label: t.roles.user },
              { value: 'system_admin', label: t.roles.system_admin },
            ]}
          />
        </div>
      </div>

      {/* Users Table */}
      <DataTable<User>
        data={filteredUsers}
        rowKey={(u) => u.id}
        emptyMessage={t.common.noResults}
        onRowClick={(u) => setSelectedUserId(u.id)}
        columns={[
          {
            key: 'user',
            header: au.colUser,
            render: (row) => (
              <div className="flex items-center gap-3">
                <Avatar initials={row.initials} color={row.avatarColor} size="sm" />
                <div>
                  <p className="font-semibold text-[var(--text-primary)]">
                    {localize(row.fullName)}
                  </p>
                  <p className="text-xs text-[var(--text-muted)]">{row.email}</p>
                </div>
              </div>
            ),
          },
          {
            key: 'role',
            header: au.colRole,
            render: (row) => (
              <Badge variant={row.platformRole === 'system_admin' ? 'brand' : 'neutral'} dot>
                {t.roles[row.platformRole]}
              </Badge>
            ),
          },
          {
            key: 'status',
            header: au.colStatus,
            render: (row) => (
              <Badge variant={statusVariant(row.status)} dot>
                {t.statuses[row.status]}
              </Badge>
            ),
          },
          {
            key: 'created',
            header: au.colCreated,
            render: (row) => <span className="text-xs text-[var(--text-muted)]">{row.createdAt}</span>,
          },
          {
            key: 'actions',
            header: t.common.actions,
            render: (row) => (
              <Button
                size="sm"
                variant="outline"
                leftIcon={<Eye className="h-3.5 w-3.5" />}
                onClick={(e) => {
                  e.stopPropagation();
                  setSelectedUserId(row.id);
                }}
              >
                {t.common.view}
              </Button>
            ),
          },
        ]}
      />

      {/* User Account Details Drawer */}
      <Drawer
        open={Boolean(selectedUser)}
        onClose={() => setSelectedUserId(null)}
        title={au.detailsTitle}
        subtitle={selectedUser?.email}
        footer={
          <Button variant="outline" onClick={() => setSelectedUserId(null)}>
            {t.common.close}
          </Button>
        }
      >
        {selectedUser && (
          <div className="space-y-5">
            <div className="flex items-center gap-3.5">
              <Avatar
                initials={selectedUser.initials}
                color={selectedUser.avatarColor}
                size="lg"
              />
              <div>
                <h3 className="text-base font-bold text-[var(--text-primary)]">
                  {localize(selectedUser.fullName)}
                </h3>
                <p className="text-xs text-[var(--text-muted)]">
                  {localize(selectedUser.specialty)}
                </p>
                <div className="flex flex-wrap gap-1.5 mt-2">
                  <Badge variant={statusVariant(selectedUser.status)} dot>
                    {t.statuses[selectedUser.status]}
                  </Badge>
                  <Badge variant="brand">{t.roles[selectedUser.platformRole]}</Badge>
                </div>
              </div>
            </div>

            {/* Manage Account Status */}
            <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-4 space-y-3">
              <p className="text-xs font-semibold text-[var(--text-primary)]">
                {au.manageStatusTitle}
              </p>

              {selectedUser.id === currentUser.id || selectedUser.platformRole === 'system_admin' ? (
                <AlertBanner tone="info">
                  <span className="inline-flex items-center gap-1.5">
                    <ShieldCheck className="h-4 w-4 shrink-0" />
                    {au.selfProtectedNote}
                  </span>
                </AlertBanner>
              ) : (
                <div className="flex flex-wrap gap-2">
                  <Button
                    size="sm"
                    variant={selectedUser.status === 'active' ? 'primary' : 'outline'}
                    leftIcon={<CheckCircle2 className="h-3.5 w-3.5" />}
                    onClick={() => handleStatusChange(selectedUser.id, 'active')}
                  >
                    {au.activateBtn}
                  </Button>
                  <Button
                    size="sm"
                    variant={selectedUser.status === 'pending_verification' ? 'secondary' : 'outline'}
                    leftIcon={<Clock className="h-3.5 w-3.5" />}
                    onClick={() => handleStatusChange(selectedUser.id, 'pending_verification')}
                  >
                    {au.markPendingBtn}
                  </Button>
                  <Button
                    size="sm"
                    variant={selectedUser.status === 'suspended' ? 'danger' : 'outline'}
                    leftIcon={<Ban className="h-3.5 w-3.5" />}
                    onClick={() => handleStatusChange(selectedUser.id, 'suspended')}
                  >
                    {au.suspendBtn}
                  </Button>
                </div>
              )}
            </div>

            {/* Oversight Summary of Associated Projects (Read-Only) */}
            <div className="space-y-2.5">
              <p className="text-xs font-semibold text-[var(--text-muted)]">
                {au.userProjectsTitle}
              </p>
              {selectedUserProjects.length === 0 ? (
                <p className="text-xs text-[var(--text-muted)]">{au.noUserProjects}</p>
              ) : (
                <div className="space-y-2">
                  {selectedUserProjects.map(({ project, role }) =>
                    project ? (
                      <div
                        key={project.id}
                        className="flex items-center justify-between gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3.5 py-2.5 text-xs"
                      >
                        <span className="font-semibold text-[var(--text-primary)] truncate">
                          {localize(project.name)}
                        </span>
                        <Badge variant={role === 'project_manager' ? 'brand' : 'cyan'} dot>
                          {t.roles[role]}
                        </Badge>
                      </div>
                    ) : null
                  )}
                </div>
              )}
            </div>
          </div>
        )}
      </Drawer>
    </div>
  );
};
