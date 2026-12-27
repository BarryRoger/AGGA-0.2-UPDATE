export type Language = 'ar' | 'en';
export type Theme = 'light' | 'dark';

export interface LocalizedText {
  ar: string;
  en: string;
}

/* Platform-level & Project-level roles strictly aligned with AGGA analysis */
export type PlatformRole = 'user' | 'system_admin';
export type ProjectRole = 'project_manager' | 'project_member';

export type AccountStatus = 'active' | 'suspended' | 'pending_verification';
export type ProjectStatus = 'active' | 'completed' | 'suspended' | 'under_review';
export type PhaseStatus = 'completed' | 'in_progress' | 'upcoming';
export type TaskStatus = 'todo' | 'in_progress' | 'in_review' | 'completed';
export type TaskPriority = 'low' | 'medium' | 'high' | 'urgent';

export type AssetFileType = '3d_model' | 'code' | 'audio' | 'image';
export type AssetStatus = 'draft' | 'in_review' | 'changes_requested' | 'approved';
export type ReviewStatus = 'pending' | 'changes_requested' | 'approved';
export type DependencyType = 'uses_texture' | 'imports_script' | 'triggers_audio' | 'references_model';

/* Permission matrix for Project Members (RBAC) */
export interface MemberPermissions {
  canUploadAssets: boolean;
  canCreateVersions: boolean;
  canEditTaskStatus: boolean;
  canComment: boolean;
  canViewProgress: boolean;
  canDeleteAssets: boolean;
}

export interface User {
  id: string;
  fullName: LocalizedText;
  email: string;
  initials: string;
  avatarColor: string;
  platformRole: PlatformRole;
  status: AccountStatus;
  createdAt: string;
  specialty: LocalizedText;
}

export interface RoleDefinition {
  id: string;
  code: 'system_admin' | 'project_manager' | 'project_member';
  name: LocalizedText;
  description: LocalizedText;
  permissions: {
    id: string;
    label: LocalizedText;
    enabled: boolean;
  }[];
  usersCount: number;
}

export interface ProjectPhase {
  id: string;
  projectId: string;
  name: LocalizedText;
  startDate: string;
  endDate: string;
  status: PhaseStatus;
  progress: number;
}

export interface TeamMember {
  id: string;
  teamId: string;
  userId: string;
  projectRole: ProjectRole;
  roleInTeam: LocalizedText;
  permissions: MemberPermissions;
  joinedAt: string;
}

export interface Team {
  id: string;
  projectId: string;
  name: LocalizedText;
  description: LocalizedText;
  inviteCode: string;
  inviteActive: boolean;
  createdAt: string;
}

export interface Project {
  id: string;
  teamId: string;
  name: LocalizedText;
  description: LocalizedText;
  iconKey: 'gamepad' | 'layers' | 'sparkles' | 'box';
  accentColor: string;
  managerId: string;
  status: ProjectStatus;
  startDate: string;
  endDate: string;
  createdAt: string;
  progress: number;
  suspensionReason?: LocalizedText;
}

export interface Task {
  id: string;
  projectId: string;
  title: LocalizedText;
  description: LocalizedText;
  status: TaskStatus;
  priority: TaskPriority;
  assigneeId: string;
  linkedAssetIds: string[];
  dueDate: string;
  isOverdue: boolean;
  createdAt: string;
}

export interface AssetVersion {
  id: string;
  assetId: string;
  versionNumber: string;
  fileSizeKb: number;
  uploadedBy: string;
  uploadDate: string;
  notes: LocalizedText;
  isCurrent: boolean;
}

export interface Asset {
  id: string;
  projectId: string;
  name: string;
  displayName: LocalizedText;
  fileType: AssetFileType;
  extension: string;
  fileSizeKb: number;
  currentVersion: string;
  status: AssetStatus;
  tags: string[];
  aiSuggestedTags?: string[];
  uploadedBy: string;
  lockedByUserId?: string;
  createdAt: string;
  description: LocalizedText;
  healthStatus: 'healthy' | 'warning';
  previewSnippet?: string;
}

export interface AssetDependency {
  id: string;
  projectId: string;
  sourceAssetId: string;
  targetAssetId: string;
  type: DependencyType;
  description: LocalizedText;
}

export interface AssetReview {
  id: string;
  projectId: string;
  assetId: string;
  taskId?: string;
  submittedBy: string;
  reviewerId: string;
  versionNumber: string;
  status: ReviewStatus;
  comments: LocalizedText;
  reviewDate: string;
}

export interface CommentItem {
  id: string;
  projectId: string;
  taskId?: string;
  assetId?: string;
  authorId: string;
  topic: LocalizedText;
  content: LocalizedText;
  createdAt: string;
}

export interface ActivityLogItem {
  id: string;
  projectId: string;
  actorId: string;
  actionType:
    | 'asset_uploaded'
    | 'version_restored'
    | 'task_updated'
    | 'review_approved'
    | 'review_requested'
    | 'dependency_linked'
    | 'member_joined'
    | 'project_updated';
  description: LocalizedText;
  createdAt: string;
}

export interface ReleaseNoteSummary {
  id: string;
  projectId: string;
  period: LocalizedText;
  title: LocalizedText;
  highlights: LocalizedText[];
  tips: LocalizedText[];
  generatedAt: string;
}
