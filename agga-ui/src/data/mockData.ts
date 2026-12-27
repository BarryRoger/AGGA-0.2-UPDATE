import type {
  ActivityLogItem,
  Asset,
  AssetDependency,
  AssetReview,
  AssetVersion,
  CommentItem,
  Project,
  ProjectPhase,
  ReleaseNoteSummary,
  RoleDefinition,
  Task,
  Team,
  TeamMember,
  User,
} from '../types/agga';

/* =========================================================================
 * Demo Data Only — Realistic Game Development Sample Dataset for AGGA UI
 * ========================================================================= */

export const DEMO_USERS: User[] = [
  {
    id: 'usr-1',
    fullName: { ar: 'إبراهيم الحريبي', en: 'Ibrahim Al-Huraibi' },
    email: 'ibrahim@agga-demo.io',
    initials: 'إح',
    avatarColor: '#1d4ed8',
    platformRole: 'user',
    status: 'active',
    createdAt: '2026-08-12',
    specialty: { ar: 'قائد تطوير ومهندس أصول', en: 'Lead Developer & Asset Architect' },
  },
  {
    id: 'usr-2',
    fullName: { ar: 'خالد عبدالكريم', en: 'Khalid Abdulkarim' },
    email: 'khalid.a@agga-demo.io',
    initials: 'خع',
    avatarColor: '#0891b2',
    platformRole: 'user',
    status: 'active',
    createdAt: '2026-08-15',
    specialty: { ar: 'مصمم مجسمات ثلاثية الأبعاد', en: '3D Character & Environment Artist' },
  },
  {
    id: 'usr-3',
    fullName: { ar: 'كهلان قربع', en: 'Kahlan Qorba' },
    email: 'kahlan@agga-demo.io',
    initials: 'كق',
    avatarColor: '#0d9488',
    platformRole: 'user',
    status: 'active',
    createdAt: '2026-08-18',
    specialty: { ar: 'مبرمج محرك ألعاب ومؤثرات', en: 'Gameplay & Shader Programmer' },
  },
  {
    id: 'usr-4',
    fullName: { ar: 'خالد الطهيف', en: 'Khalid Al-Tuhaif' },
    email: 'khalid.t@agga-demo.io',
    initials: 'خط',
    avatarColor: '#6366f1',
    platformRole: 'user',
    status: 'active',
    createdAt: '2026-08-22',
    specialty: { ar: 'مصمم صوتيات ومؤثرات سمعية', en: 'Audio & SFX Designer' },
  },
  {
    id: 'usr-5',
    fullName: { ar: 'إبراهيم راجح', en: 'Ibrahim Rajeh' },
    email: 'ibrahim.r@agga-demo.io',
    initials: 'إر',
    avatarColor: '#0284c7',
    platformRole: 'user',
    status: 'active',
    createdAt: '2026-09-01',
    specialty: { ar: 'مدير إنتاج ألعاب مستقلة', en: 'Indie Game Producer' },
  },
  {
    id: 'usr-6',
    fullName: { ar: 'سارة المنصور', en: 'Sara Al-Mansour' },
    email: 'sara.m@agga-demo.io',
    initials: 'سم',
    avatarColor: '#d97706',
    platformRole: 'user',
    status: 'pending_verification',
    createdAt: '2026-10-11',
    specialty: { ar: 'مصممة خامات وواجهات', en: 'Texture & UI Artist' },
  },
  {
    id: 'usr-7',
    fullName: { ar: 'طارق العولقي', en: 'Tariq Al-Awlaqi' },
    email: 'tariq@agga-demo.io',
    initials: 'طع',
    avatarColor: '#dc2626',
    platformRole: 'user',
    status: 'suspended',
    createdAt: '2026-09-20',
    specialty: { ar: 'مطور نماذج أولية', en: 'Prototype Developer' },
  },
  {
    id: 'usr-admin',
    fullName: { ar: 'مسؤول منصة AGGA', en: 'AGGA Platform Admin' },
    email: 'admin@agga-demo.io',
    initials: 'AD',
    avatarColor: '#0f172a',
    platformRole: 'system_admin',
    status: 'active',
    createdAt: '2026-08-01',
    specialty: { ar: 'مسؤول النظام والإشراف العام', en: 'System Administrator' },
  },
];

export const DEMO_TEAMS: Team[] = [
  {
    id: 'team-1',
    projectId: 'proj-game-assets',
    name: { ar: 'فريق أصول الألعاب الأساسي', en: 'Core Game Assets Team' },
    description: {
      ar: 'فريق متعدد التخصصات يضم مصممي 3D ومبرمجي الألعاب ومهندسي الصوت.',
      en: 'Cross-functional team of 3D artists, gameplay programmers, and sound engineers.',
    },
    inviteCode: 'AGGA-GA-2026',
    inviteActive: true,
    createdAt: '2026-08-20',
  },
  {
    id: 'team-2',
    projectId: 'proj-starlight',
    name: { ar: 'استوديو ستارلايت المستقل', en: 'Starlight Indie Studio' },
    description: {
      ar: 'فريق تطوير لعبة المغامرات الفضائية Starlight Odyssey.',
      en: 'Development squad for the indie adventure game Starlight Odyssey.',
    },
    inviteCode: 'AGGA-SL-8842',
    inviteActive: true,
    createdAt: '2026-09-04',
  },
  {
    id: 'team-3',
    projectId: 'proj-desert-rally',
    name: { ar: 'فريق محاكاة السباقات', en: 'Desert Rally Dev Team' },
    description: {
      ar: 'فريق مختص بأصول المركبات وحلبات السباق.',
      en: 'Specialized team for vehicle assets and desert tracks.',
    },
    inviteCode: 'AGGA-DR-4019',
    inviteActive: false,
    createdAt: '2026-09-18',
  },
];

/* Notice: usr-1 is Project Manager in proj-game-assets AND Project Member in proj-starlight */
export const DEMO_TEAM_MEMBERS: TeamMember[] = [
  {
    id: 'tm-1',
    teamId: 'team-1',
    userId: 'usr-1',
    projectRole: 'project_manager',
    roleInTeam: { ar: 'مدير المشروع', en: 'Project Manager' },
    permissions: {
      canUploadAssets: true,
      canCreateVersions: true,
      canEditTaskStatus: true,
      canComment: true,
      canViewProgress: true,
      canDeleteAssets: true,
    },
    joinedAt: '2026-08-20',
  },
  {
    id: 'tm-2',
    teamId: 'team-1',
    userId: 'usr-2',
    projectRole: 'project_member',
    roleInTeam: { ar: 'فنان 3D رئيسي', en: 'Lead 3D Artist' },
    permissions: {
      canUploadAssets: true,
      canCreateVersions: true,
      canEditTaskStatus: true,
      canComment: true,
      canViewProgress: true,
      canDeleteAssets: false,
    },
    joinedAt: '2026-08-21',
  },
  {
    id: 'tm-3',
    teamId: 'team-1',
    userId: 'usr-3',
    projectRole: 'project_member',
    roleInTeam: { ar: 'مبرمج أسلوب لعب', en: 'Gameplay Programmer' },
    permissions: {
      canUploadAssets: true,
      canCreateVersions: true,
      canEditTaskStatus: true,
      canComment: true,
      canViewProgress: true,
      canDeleteAssets: false,
    },
    joinedAt: '2026-08-22',
  },
  {
    id: 'tm-4',
    teamId: 'team-1',
    userId: 'usr-4',
    projectRole: 'project_member',
    roleInTeam: { ar: 'مصمم صوتيات', en: 'Audio Designer' },
    permissions: {
      canUploadAssets: false,
      canCreateVersions: false,
      canEditTaskStatus: true,
      canComment: true,
      canViewProgress: true,
      canDeleteAssets: false,
    },
    joinedAt: '2026-08-25',
  },
  // Team 2: Starlight Odyssey (usr-5 is PM, usr-1 is Project Member!)
  {
    id: 'tm-5',
    teamId: 'team-2',
    userId: 'usr-5',
    projectRole: 'project_manager',
    roleInTeam: { ar: 'مدير المشروع', en: 'Project Manager' },
    permissions: {
      canUploadAssets: true,
      canCreateVersions: true,
      canEditTaskStatus: true,
      canComment: true,
      canViewProgress: true,
      canDeleteAssets: true,
    },
    joinedAt: '2026-09-04',
  },
  {
    id: 'tm-6',
    teamId: 'team-2',
    userId: 'usr-1',
    projectRole: 'project_member',
    roleInTeam: { ar: 'مبرمج أصول وشيدرز', en: 'Asset & Shader Contributor' },
    permissions: {
      canUploadAssets: true,
      canCreateVersions: true,
      canEditTaskStatus: true,
      canComment: true,
      canViewProgress: true,
      canDeleteAssets: false,
    },
    joinedAt: '2026-09-05',
  },
  {
    id: 'tm-7',
    teamId: 'team-2',
    userId: 'usr-2',
    projectRole: 'project_member',
    roleInTeam: { ar: 'مصمم بيئات 3D', en: '3D Environment Artist' },
    permissions: {
      canUploadAssets: true,
      canCreateVersions: true,
      canEditTaskStatus: true,
      canComment: true,
      canViewProgress: true,
      canDeleteAssets: false,
    },
    joinedAt: '2026-09-06',
  },
];

export const DEMO_PROJECTS: Project[] = [
  {
    id: 'proj-game-assets',
    teamId: 'team-1',
    name: { ar: 'Game Assets', en: 'Game Assets' },
    description: {
      ar: 'منصة عمل لإدارة الأصول الرقمية الخاصة بتطوير الألعاب.',
      en: 'Collaborative workspace for managing game development digital assets.',
    },
    iconKey: 'gamepad',
    accentColor: '#1d4ed8',
    managerId: 'usr-1',
    status: 'active',
    startDate: '2026-08-20',
    endDate: '2027-01-30',
    createdAt: '2026-08-20',
    progress: 68,
  },
  {
    id: 'proj-starlight',
    teamId: 'team-2',
    name: { ar: 'Starlight Odyssey', en: 'Starlight Odyssey' },
    description: {
      ar: 'مشروع لعبة مغامرات فضائية مستقلة تشمل مجسمات مركبات وخامات ومؤثرات صوتية.',
      en: 'Indie sci-fi adventure game featuring spacecraft models, PBR textures, and SFX.',
    },
    iconKey: 'sparkles',
    accentColor: '#0891b2',
    managerId: 'usr-5',
    status: 'active',
    startDate: '2026-09-04',
    endDate: '2027-02-15',
    createdAt: '2026-09-04',
    progress: 54,
  },
  {
    id: 'proj-desert-rally',
    teamId: 'team-3',
    name: { ar: 'Desert Rally 3D', en: 'Desert Rally 3D' },
    description: {
      ar: 'مشروع أصول مركبات وحلبات صحراوية قيد المراجعة الإدارية لحقوق بعض الملفات.',
      en: 'Desert racing vehicle & track asset pack under administrative compliance review.',
    },
    iconKey: 'box',
    accentColor: '#d97706',
    managerId: 'usr-7',
    status: 'suspended',
    startDate: '2026-09-18',
    endDate: '2027-03-01',
    createdAt: '2026-09-18',
    progress: 29,
    suspensionReason: {
      ar: 'تعليق مؤقت لحين التحقق من حقوق ملكية بعض الخامات المرفوعة.',
      en: 'Temporarily suspended pending license verification for uploaded textures.',
    },
  },
];

export const DEMO_PHASES: ProjectPhase[] = [
  {
    id: 'ph-1',
    projectId: 'proj-game-assets',
    name: { ar: 'المرحلة 1: النماذج الأولية والهيكلة', en: 'Phase 1: Prototyping & Architecture' },
    startDate: '2026-08-20',
    endDate: '2026-09-25',
    status: 'completed',
    progress: 100,
  },
  {
    id: 'ph-2',
    projectId: 'proj-game-assets',
    name: { ar: 'المرحلة 2: إنتاج الشخصيات والأصول الأساسية', en: 'Phase 2: Core Characters & Assets' },
    startDate: '2026-09-26',
    endDate: '2026-11-30',
    status: 'in_progress',
    progress: 72,
  },
  {
    id: 'ph-3',
    projectId: 'proj-game-assets',
    name: { ar: 'المرحلة 3: الدمج النهائي والمراجعة', en: 'Phase 3: Integration & Final QA' },
    startDate: '2026-12-01',
    endDate: '2027-01-30',
    status: 'upcoming',
    progress: 15,
  },
  {
    id: 'ph-4',
    projectId: 'proj-starlight',
    name: { ar: 'المرحلة 1: تصميم المركبة والبيئة الفضائية', en: 'Phase 1: Spacecraft & Space Environment' },
    startDate: '2026-09-04',
    endDate: '2026-11-15',
    status: 'in_progress',
    progress: 64,
  },
];

export const DEMO_ASSETS: Asset[] = [
  {
    id: 'ast-1',
    projectId: 'proj-game-assets',
    name: 'Hero_Knight_Rigged.glb',
    displayName: { ar: 'مجسم الفارس البطل (مجهز للتحريك)', en: 'Hero Knight Rigged Model' },
    fileType: '3d_model',
    extension: '.glb',
    fileSizeKb: 14820,
    currentVersion: 'v2.1',
    status: 'in_review',
    tags: ['character', '3d-rig', 'hero', 'pbr'],
    aiSuggestedTags: ['medieval', 'armor-mesh', 'lod-ready'],
    uploadedBy: 'usr-2',
    lockedByUserId: 'usr-2',
    createdAt: '2026-10-04',
    description: {
      ar: 'المجسم الرئيسي لشخصية البطل مع الهيكل العظمي وخامات PBR عالية الدقة.',
      en: 'Primary hero character mesh with full humanoid rig and PBR materials.',
    },
    healthStatus: 'healthy',
  },
  {
    id: 'ast-2',
    projectId: 'proj-game-assets',
    name: 'Knight_Armor_Albedo.png',
    displayName: { ar: 'خامة درع الفارس (Albedo 4K)', en: 'Knight Armor Albedo Texture' },
    fileType: 'image',
    extension: '.png',
    fileSizeKb: 4320,
    currentVersion: 'v1.4',
    status: 'approved',
    tags: ['texture', '4k', 'armor', 'albedo'],
    aiSuggestedTags: ['metallic', 'pbr-map'],
    uploadedBy: 'usr-2',
    createdAt: '2026-09-29',
    description: {
      ar: 'خامة الألوان الأساسية لدرع الفارس بدقة 4K مرتبطة مباشرة بالمجسم الرئيسي.',
      en: 'Base 4K albedo map for the hero armor directly referenced by the 3D rig.',
    },
    healthStatus: 'healthy',
  },
  {
    id: 'ast-3',
    projectId: 'proj-game-assets',
    name: 'PlayerCombatController.cs',
    displayName: { ar: 'برمجية التحكم بالقتال والحركة', en: 'Player Combat Controller Script' },
    fileType: 'code',
    extension: '.cs',
    fileSizeKb: 28,
    currentVersion: 'v3.0',
    status: 'approved',
    tags: ['csharp', 'combat', 'gameplay', 'controller'],
    aiSuggestedTags: ['state-machine', 'input-handler'],
    uploadedBy: 'usr-3',
    createdAt: '2026-10-12',
    description: {
      ar: 'كود التحكم بحركات القتال وتفعيل المؤثرات الصوتية والأنيميشن الخاصة بالبطل.',
      en: 'Core C# gameplay script orchestrating hero combat states, animation triggers, and SFX.',
    },
    healthStatus: 'healthy',
    previewSnippet: `using UnityEngine;

public class PlayerCombatController : MonoBehaviour
{
    [SerializeField] private Animator heroAnimator;
    [SerializeField] private AudioSource swordSlashSfx;
    [SerializeField] private float comboWindow = 0.65f;

    public void TriggerPrimaryAttack(int comboIndex)
    {
        heroAnimator.SetInteger("ComboStep", comboIndex);
        heroAnimator.SetTrigger("Attack");
        if (swordSlashSfx != null) swordSlashSfx.Play();
    }
}`,
  },
  {
    id: 'ast-4',
    projectId: 'proj-game-assets',
    name: 'Sword_Slash_Metal_SFX.wav',
    displayName: { ar: 'مؤثر صوتي لضربة السيف المعدني', en: 'Metallic Sword Slash SFX' },
    fileType: 'audio',
    extension: '.wav',
    fileSizeKb: 1640,
    currentVersion: 'v1.2',
    status: 'changes_requested',
    tags: ['audio', 'sfx', 'combat', 'weapon'],
    aiSuggestedTags: ['foley', 'metal-impact'],
    uploadedBy: 'usr-4',
    createdAt: '2026-10-18',
    description: {
      ar: 'مؤثر صوتي عالي الجودة لحركة السيف؛ مطلوب تقليل الصدى في النهاية.',
      en: 'High-fidelity weapon slash audio clip; minor tail reverb reduction requested.',
    },
    healthStatus: 'warning',
  },
  {
    id: 'ast-5',
    projectId: 'proj-starlight',
    name: 'Orbital_Cruiser_V2.glb',
    displayName: { ar: 'مجسم المركبة المدارية', en: 'Orbital Cruiser Spacecraft' },
    fileType: '3d_model',
    extension: '.glb',
    fileSizeKb: 19200,
    currentVersion: 'v2.0',
    status: 'in_review',
    tags: ['spaceship', '3d', 'sci-fi'],
    aiSuggestedTags: ['hull-mesh', 'hard-surface'],
    uploadedBy: 'usr-1',
    createdAt: '2026-10-20',
    description: {
      ar: 'مجسم مركبة الاستكشاف الرئيسية في مشروع Starlight Odyssey.',
      en: 'Main exploration spacecraft 3D asset for Starlight Odyssey.',
    },
    healthStatus: 'healthy',
  },
  {
    id: 'ast-6',
    projectId: 'proj-starlight',
    name: 'ThrusterGlowShader.hlsl',
    displayName: { ar: 'شيدر توهج المحركات النفاثة', en: 'Thruster Glow Shader' },
    fileType: 'code',
    extension: '.hlsl',
    fileSizeKb: 14,
    currentVersion: 'v1.1',
    status: 'approved',
    tags: ['shader', 'hlsl', 'vfx'],
    aiSuggestedTags: ['emissive', 'thruster'],
    uploadedBy: 'usr-1',
    createdAt: '2026-10-22',
    description: {
      ar: 'شيدر مخصص لتأثير البلازما المتوهجة لمحركات المركبة المدارية.',
      en: 'Custom HLSL plasma glow shader attached to the Orbital Cruiser engines.',
    },
    healthStatus: 'healthy',
    previewSnippet: `float4 FragThrusterGlow(Varyings input) : SV_Target
{
    float pulse = 0.75 + 0.25 * sin(_Time.y * 8.0);
    float3 coreColor = float3(0.05, 0.78, 0.92) * _Intensity * pulse;
    return float4(coreColor, saturate(input.uv.y));
}`,
  },
];

export const DEMO_VERSIONS: AssetVersion[] = [
  {
    id: 'ver-1',
    assetId: 'ast-1',
    versionNumber: 'v1.0',
    fileSizeKb: 13200,
    uploadedBy: 'usr-2',
    uploadDate: '2026-10-04 10:15',
    notes: { ar: 'النسخة الأولية للمجسم بدون تحسين عدد المضلعات.', en: 'Initial base mesh before polygon optimization.' },
    isCurrent: false,
  },
  {
    id: 'ver-2',
    assetId: 'ast-1',
    versionNumber: 'v2.0',
    fileSizeKb: 14500,
    uploadedBy: 'usr-2',
    uploadDate: '2026-10-14 16:40',
    notes: { ar: 'إضافة الهيكل العظمي الكامل وربط خامات الدرع.', en: 'Added full skeletal rig and bound armor materials.' },
    isCurrent: false,
  },
  {
    id: 'ver-3',
    assetId: 'ast-1',
    versionNumber: 'v2.1',
    fileSizeKb: 14820,
    uploadedBy: 'usr-2',
    uploadDate: '2026-10-24 11:20',
    notes: { ar: 'تحسين مفاصل الكتف وتخفيض استهلاك الذاكرة بنسبة 12%.', en: 'Refined shoulder joints and reduced memory footprint by 12%.' },
    isCurrent: true,
  },
  {
    id: 'ver-4',
    assetId: 'ast-5',
    versionNumber: 'v1.0',
    fileSizeKb: 18100,
    uploadedBy: 'usr-1',
    uploadDate: '2026-10-12 09:40',
    notes: { ar: 'النموذج الأساسي لهيكل المركبة المدارية.', en: 'Initial hull geometry for the Orbital Cruiser.' },
    isCurrent: false,
  },
  {
    id: 'ver-5',
    assetId: 'ast-5',
    versionNumber: 'v2.0',
    fileSizeKb: 19200,
    uploadedBy: 'usr-1',
    uploadDate: '2026-10-20 14:15',
    notes: { ar: 'ربط فتحات المحركات بشيدر التوهج وتحسين تفاصيل القمرة.', en: 'Bound engine nozzles to glow shader and refined cockpit detail.' },
    isCurrent: true,
  },
];

export const DEMO_DEPENDENCIES: AssetDependency[] = [
  {
    id: 'dep-1',
    projectId: 'proj-game-assets',
    sourceAssetId: 'ast-1',
    targetAssetId: 'ast-2',
    type: 'uses_texture',
    description: {
      ar: 'مجسم الفارس يعتمد مباشرة على خامة الدرع Knight_Armor_Albedo.png.',
      en: 'Hero Knight model directly binds Knight_Armor_Albedo.png.',
    },
  },
  {
    id: 'dep-2',
    projectId: 'proj-game-assets',
    sourceAssetId: 'ast-3',
    targetAssetId: 'ast-1',
    type: 'references_model',
    description: {
      ar: 'سكربت القتال يستدعي حركات الهيكل العظمي في مجسم الفارس.',
      en: 'Combat controller references animator bones from Hero_Knight_Rigged.glb.',
    },
  },
  {
    id: 'dep-3',
    projectId: 'proj-game-assets',
    sourceAssetId: 'ast-3',
    targetAssetId: 'ast-4',
    type: 'triggers_audio',
    description: {
      ar: 'تفعيل ضربة السيف يشغّل ملف الصوت Sword_Slash_Metal_SFX.wav.',
      en: 'Primary attack trigger plays Sword_Slash_Metal_SFX.wav.',
    },
  },
  {
    id: 'dep-4',
    projectId: 'proj-starlight',
    sourceAssetId: 'ast-5',
    targetAssetId: 'ast-6',
    type: 'imports_script',
    description: {
      ar: 'المركبة المدارية تستخدم شيدر توهج المحركات ThrusterGlowShader.hlsl.',
      en: 'Orbital Cruiser uses ThrusterGlowShader.hlsl on engine nozzles.',
    },
  },
];

export const DEMO_TASKS: Task[] = [
  {
    id: 'tsk-1',
    projectId: 'proj-game-assets',
    title: { ar: 'مراجعة نهائية لهيكل مجسم الفارس v2.1', en: 'Final review of Hero Knight rig v2.1' },
    description: {
      ar: 'التأكد من ثبات الأوزان العظمية وارتباط خامات الدرع قبل الاعتماد.',
      en: 'Verify skin weights and PBR armor binding before final approval.',
    },
    status: 'in_review',
    priority: 'high',
    assigneeId: 'usr-2',
    linkedAssetIds: ['ast-1', 'ast-2'],
    dueDate: '2026-11-30',
    isOverdue: false,
    createdAt: '2026-10-15',
  },
  {
    id: 'tsk-2',
    projectId: 'proj-game-assets',
    title: { ar: 'تقليل الصدى في مؤثر صوت السيف المعدني', en: 'Reduce tail reverb in metallic sword SFX' },
    description: {
      ar: 'تعديل ملف الصوت وتصدير نسخة v1.3 متوافقة مع تتابع الضربات السريع.',
      en: 'Trim reverb tail and export v1.3 suited for rapid combo swings.',
    },
    status: 'in_progress',
    priority: 'urgent',
    assigneeId: 'usr-4',
    linkedAssetIds: ['ast-4'],
    dueDate: '2026-11-20',
    isOverdue: true,
    createdAt: '2026-10-19',
  },
  {
    id: 'tsk-3',
    projectId: 'proj-game-assets',
    title: { ar: 'ربط ضربات الكومبو بمتحكم القتال', en: 'Wire combo attack states in Combat Controller' },
    description: {
      ar: 'استكمال تسلسل 3 ضربات متتابعة وربطها بالأنيميشن والمؤثر الصوتي.',
      en: 'Complete 3-hit combo chain linked to character animations and SFX.',
    },
    status: 'completed',
    priority: 'medium',
    assigneeId: 'usr-3',
    linkedAssetIds: ['ast-3'],
    dueDate: '2026-11-12',
    isOverdue: false,
    createdAt: '2026-10-08',
  },
  {
    id: 'tsk-4',
    projectId: 'proj-game-assets',
    title: { ar: 'تجهيز مستويات التفاصيل (LOD) لمجسمات البيئة', en: 'Prepare environment prop LOD meshes' },
    description: {
      ar: 'إنشاء 3 مستويات تفاصيل لأبراج القلعة لتحسين معدل الإطارات.',
      en: 'Generate 3 LOD tiers for castle towers to maintain 60 FPS.',
    },
    status: 'todo',
    priority: 'medium',
    assigneeId: 'usr-2',
    linkedAssetIds: [],
    dueDate: '2026-12-08',
    isOverdue: false,
    createdAt: '2026-10-25',
  },
  {
    id: 'tsk-5',
    projectId: 'proj-starlight',
    title: { ar: 'تحسين توهج محركات المركبة المدارية', en: 'Optimize Orbital Cruiser thruster glow' },
    description: {
      ar: 'تحديث معايير النبض اللوني في شيدر المحرك وربطه بإصدار المركبة الجديد.',
      en: 'Tune color pulse parameters in thruster shader and link to v2.0 spacecraft.',
    },
    status: 'in_progress',
    priority: 'high',
    assigneeId: 'usr-1',
    linkedAssetIds: ['ast-5', 'ast-6'],
    dueDate: '2026-12-02',
    isOverdue: false,
    createdAt: '2026-10-21',
  },
  {
    id: 'tsk-6',
    projectId: 'proj-starlight',
    title: { ar: 'فحص اعتماديات قمرة القيادة قبل تحديث الإصدار', en: 'Check cockpit dependencies before v2.1 update' },
    description: {
      ar: 'التأكد من عدم كسر روابط الشيدر عند استبدال مجسم القمرة.',
      en: 'Confirm shader references stay intact when replacing cockpit mesh.',
    },
    status: 'todo',
    priority: 'urgent',
    assigneeId: 'usr-1',
    linkedAssetIds: ['ast-5'],
    dueDate: '2026-11-24',
    isOverdue: true,
    createdAt: '2026-10-23',
  },
];

export const DEMO_REVIEWS: AssetReview[] = [
  {
    id: 'rev-1',
    projectId: 'proj-game-assets',
    assetId: 'ast-1',
    taskId: 'tsk-1',
    submittedBy: 'usr-2',
    reviewerId: 'usr-1',
    versionNumber: 'v2.1',
    status: 'pending',
    comments: {
      ar: 'تم تحسين مفاصل الكتف وتخفيف حجم المجسم، جاهز للمراجعة والاعتماد النهائي.',
      en: 'Shoulder joints refined and mesh optimized; ready for final approval.',
    },
    reviewDate: '2026-11-26',
  },
  {
    id: 'rev-2',
    projectId: 'proj-game-assets',
    assetId: 'ast-4',
    taskId: 'tsk-2',
    submittedBy: 'usr-4',
    reviewerId: 'usr-1',
    versionNumber: 'v1.2',
    status: 'changes_requested',
    comments: {
      ar: 'جودة الصوت ممتازة، يُرجى تقصير الصدى في آخر 0.3 ثانية ليتناسب مع الضربات السريعة.',
      en: 'Great metallic clarity; please shorten tail reverb by 0.3s for rapid combos.',
    },
    reviewDate: '2026-11-22',
  },
  {
    id: 'rev-3',
    projectId: 'proj-game-assets',
    assetId: 'ast-2',
    submittedBy: 'usr-2',
    reviewerId: 'usr-1',
    versionNumber: 'v1.4',
    status: 'approved',
    comments: {
      ar: 'تم اعتماد خامة الدرع نهائياً ومطابقتها لإضاءة المحرك.',
      en: 'Approved for production; matches engine PBR lighting pipeline.',
    },
    reviewDate: '2026-11-18',
  },
  {
    id: 'rev-4',
    projectId: 'proj-starlight',
    assetId: 'ast-5',
    taskId: 'tsk-5',
    submittedBy: 'usr-1',
    reviewerId: 'usr-5',
    versionNumber: 'v2.0',
    status: 'pending',
    comments: {
      ar: 'تم رفع الإصدار v2.0 للمركبة المدارية مع ربط شيدر المحركات بانتظار اعتماد مدير المشروع.',
      en: 'Uploaded Orbital Cruiser v2.0 linked with thruster shader; awaiting PM approval.',
    },
    reviewDate: '2026-11-25',
  },
  {
    id: 'rev-5',
    projectId: 'proj-starlight',
    assetId: 'ast-6',
    submittedBy: 'usr-1',
    reviewerId: 'usr-5',
    versionNumber: 'v1.1',
    status: 'approved',
    comments: {
      ar: 'تم اعتماد شيدر توهج المحركات نهائياً بعد اختباره في المشهد الفضائي.',
      en: 'Thruster Glow Shader v1.1 approved after space-scene lighting validation.',
    },
    reviewDate: '2026-11-23',
  },
];

export const DEMO_COMMENTS: CommentItem[] = [
  {
    id: 'cmt-1',
    projectId: 'proj-game-assets',
    taskId: 'tsk-1',
    assetId: 'ast-1',
    authorId: 'usr-2',
    topic: { ar: 'توحيد مقياس المجسمات داخل المشهد', en: 'Standardizing character mesh scale' },
    content: {
      ar: 'تم ضبط ارتفاع مجسم الفارس إلى 1.85 متر وفق معايير المشروع وتحديث الإصدار v2.1.',
      en: 'Adjusted Hero Knight height to 1.85m per project standards in version v2.1.',
    },
    createdAt: '2026-11-26 14:15',
  },
  {
    id: 'cmt-2',
    projectId: 'proj-game-assets',
    taskId: 'tsk-2',
    assetId: 'ast-4',
    authorId: 'usr-1',
    topic: { ar: 'ملاحظة على توقيت مؤثر السيف', en: 'Sword SFX timing feedback' },
    content: {
      ar: 'بعد اختبار الصوت مع سكربت القتال، تقصير الصدى سيمنع تداخل الصوت عند الضغط المتكرر.',
      en: 'After testing with PlayerCombatController, trimming the tail prevents overlap on fast combos.',
    },
    createdAt: '2026-11-25 18:05',
  },
  {
    id: 'cmt-3',
    projectId: 'proj-starlight',
    taskId: 'tsk-5',
    assetId: 'ast-6',
    authorId: 'usr-5',
    topic: { ar: 'تناسق إضاءة المحركات مع البيئة الفضائية', en: 'Thruster glow calibration in space scene' },
    content: {
      ar: 'مجهود رائع في ThrusterGlowShader.hlsl! تم اعتماده ويمكنك الآن استكمال اختبار القمرة.',
      en: 'Great work on ThrusterGlowShader.hlsl! Approved—feel free to continue the cockpit dependency check.',
    },
    createdAt: '2026-11-24 13:20',
  },
];

export const DEMO_ACTIVITIES: ActivityLogItem[] = [
  {
    id: 'act-1',
    projectId: 'proj-game-assets',
    actorId: 'usr-2',
    actionType: 'asset_uploaded',
    description: {
      ar: 'رفع الإصدار v2.1 من الأصل Hero_Knight_Rigged.glb وأرسله للمراجعة.',
      en: 'Uploaded version v2.1 of Hero_Knight_Rigged.glb and submitted for review.',
    },
    createdAt: '2026-11-26 11:20',
  },
  {
    id: 'act-2',
    projectId: 'proj-game-assets',
    actorId: 'usr-1',
    actionType: 'review_requested',
    description: {
      ar: 'طلب تعديلات على الملف الصوتي Sword_Slash_Metal_SFX.wav (الإصدار v1.2).',
      en: 'Requested changes on Sword_Slash_Metal_SFX.wav (v1.2).',
    },
    createdAt: '2026-11-22 15:45',
  },
  {
    id: 'act-3',
    projectId: 'proj-game-assets',
    actorId: 'usr-3',
    actionType: 'dependency_linked',
    description: {
      ar: 'ربط اعتمادية بين PlayerCombatController.cs وملف الصوت Sword_Slash_Metal_SFX.wav.',
      en: 'Linked dependency between PlayerCombatController.cs and Sword_Slash_Metal_SFX.wav.',
    },
    createdAt: '2026-11-20 09:30',
  },
  {
    id: 'act-4',
    projectId: 'proj-game-assets',
    actorId: 'usr-1',
    actionType: 'review_approved',
    description: {
      ar: 'اعتمد الأصل Knight_Armor_Albedo.png (الإصدار v1.4) بشكل نهائي.',
      en: 'Approved asset Knight_Armor_Albedo.png (v1.4) for production.',
    },
    createdAt: '2026-11-18 17:10',
  },
  {
    id: 'act-5',
    projectId: 'proj-starlight',
    actorId: 'usr-1',
    actionType: 'asset_uploaded',
    description: {
      ar: 'رفع الإصدار v2.0 من Orbital_Cruiser_V2.glb وأرسله للمراجعة.',
      en: 'Uploaded Orbital_Cruiser_V2.glb (v2.0) and submitted for review.',
    },
    createdAt: '2026-11-25 14:15',
  },
  {
    id: 'act-6',
    projectId: 'proj-starlight',
    actorId: 'usr-5',
    actionType: 'review_approved',
    description: {
      ar: 'اعتمد شيدر ThrusterGlowShader.hlsl (الإصدار v1.1) نهائياً.',
      en: 'Approved ThrusterGlowShader.hlsl (v1.1) for production.',
    },
    createdAt: '2026-11-23 16:00',
  },
];

export const DEMO_RELEASE_NOTES: ReleaseNoteSummary[] = [
  {
    id: 'rel-1',
    projectId: 'proj-game-assets',
    period: { ar: 'تحديثات الأسبوع الرابع — نوفمبر 2026', en: 'Week 4 Summary — November 2026' },
    title: {
      ar: 'ملخص التحديثات المقترح بالمساعد الذكي — Game Assets',
      en: 'AI-Assisted Release Summary — Game Assets',
    },
    highlights: [
      {
        ar: 'اعتماد خامة الدرع Knight_Armor_Albedo.png v1.4 وربطها بمجسم البطل.',
        en: 'Approved Knight_Armor_Albedo.png v1.4 and verified hero rig binding.',
      },
      {
        ar: 'إكمال برمجة تسلسل القتال في PlayerCombatController.cs v3.0.',
        en: 'Completed 3-hit combat combo states in PlayerCombatController.cs v3.0.',
      },
      {
        ar: 'رفع إصدار v2.1 من Hero_Knight_Rigged.glb بتحسين 12% في حجم الذاكرة.',
        en: 'Uploaded Hero_Knight_Rigged.glb v2.1 with 12% memory optimization.',
      },
    ],
    tips: [
      {
        ar: 'توجد مهمة واحدة متأخرة مرتبطة بملف صوتي تعتمد عليه برمجية القتال؛ يُنصح بأولوية إنهائها.',
        en: 'One overdue audio task is linked to the combat script; prioritize resolving it.',
      },
      {
        ar: 'تأكد من فحص شجرة الاعتماديات قبل حذف أي خامة مرتبطة بمجسمات الشخصيات.',
        en: 'Review the dependency graph before deleting textures referenced by character models.',
      },
    ],
    generatedAt: '2026-11-28',
  },
  {
    id: 'rel-2',
    projectId: 'proj-starlight',
    period: { ar: 'تحديثات نوفمبر 2026', en: 'November 2026 Update' },
    title: {
      ar: 'ملخص التحديثات الدورية — Starlight Odyssey',
      en: 'Periodic Release Summary — Starlight Odyssey',
    },
    highlights: [
      {
        ar: 'اعتماد شيدر توهج المحركات ThrusterGlowShader.hlsl v1.1 رسمياً.',
        en: 'Officially approved ThrusterGlowShader.hlsl v1.1.',
      },
      {
        ar: 'تحديث مجسم المركبة المدارية إلى v2.0 وربط اعتمادية الشيدر بنجاح.',
        en: 'Updated Orbital Cruiser model to v2.0 and linked shader dependency.',
      },
    ],
    tips: [
      {
        ar: 'راجع شجرة الاعتماديات قبل تعديل قمرة القيادة لتفادي فصل روابط الشيدر.',
        en: 'Verify the dependency graph before modifying the cockpit mesh to keep shader links intact.',
      },
    ],
    generatedAt: '2026-11-26',
  },
];

export const DEMO_PLATFORM_ROLES: RoleDefinition[] = [
  {
    id: 'role-admin',
    code: 'system_admin',
    name: { ar: 'مسؤول النظام', en: 'System Administrator' },
    description: {
      ar: 'إشراف عام على المنصة: إدارة حسابات المستخدمين، الأدوار والصلاحيات العامة، مراجعة المشاريع، وإحصائيات المنصة.',
      en: 'Platform-wide oversight: user accounts, general roles & permissions, project reviews, and platform analytics.',
    },
    usersCount: 2,
    permissions: [
      { id: 'p-adm-1', label: { ar: 'عرض وإدارة حسابات المستخدمين', en: 'View & manage user accounts' }, enabled: true },
      { id: 'p-adm-2', label: { ar: 'إدارة الأدوار والصلاحيات العامة', en: 'Manage platform roles & permissions' }, enabled: true },
      { id: 'p-adm-3', label: { ar: 'استعراض المشاريع وتعليق المخالف مؤقتاً', en: 'Review & temporarily suspend projects' }, enabled: true },
      { id: 'p-adm-4', label: { ar: 'عرض الإحصائيات العامة للمنصة', en: 'View platform-wide statistics' }, enabled: true },
    ],
  },
  {
    id: 'role-pm',
    code: 'project_manager',
    name: { ar: 'مدير المشروع', en: 'Project Manager' },
    description: {
      ar: 'يُمنح تلقائياً عند إنشاء مشروع جديد؛ يدير المشروع، المراحل، الفرق وصلاحياتها، المهام، الأصول، ومراجعة الاعتماد.',
      en: 'Assigned automatically on project creation; manages project phases, teams & RBAC, tasks, assets, and reviews.',
    },
    usersCount: 18,
    permissions: [
      { id: 'p-pm-1', label: { ar: 'إنشاء وتعديل وحذف المشروع والمراحل الزمنية', en: 'Manage project details & timeline phases' }, enabled: true },
      { id: 'p-pm-2', label: { ar: 'إدارة الفرق وروابط الدعوة وصلاحيات الأعضاء', en: 'Manage teams, invites & member permissions' }, enabled: true },
      { id: 'p-pm-3', label: { ar: 'إنشاء وإسناد المهام ومراجعة واعتماد الأصول', en: 'Create/assign tasks & approve assets' }, enabled: true },
      { id: 'p-pm-4', label: { ar: 'إدارة الاعتماديات وتوليد تقارير التحديثات', en: 'Manage dependencies & release summaries' }, enabled: true },
    ],
  },
  {
    id: 'role-member',
    code: 'project_member',
    name: { ar: 'عضو المشروع', en: 'Project Member' },
    description: {
      ar: 'يُمنح عند الانضمام لمشروع عبر دعوة؛ يعمل ضمن المهام والأصول وفق الصلاحيات المحددة له داخل المشروع.',
      en: 'Assigned upon accepting a project invite; collaborates on tasks and assets per granted project permissions.',
    },
    usersCount: 74,
    permissions: [
      { id: 'p-mem-1', label: { ar: 'عرض وتحديث حالة المهام المسندة إليه', en: 'View & update assigned task statuses' }, enabled: true },
      { id: 'p-mem-2', label: { ar: 'معاينة والبحث عن الأصول الرقمية وإصداراتها', en: 'Preview & search digital assets and versions' }, enabled: true },
      { id: 'p-mem-3', label: { ar: 'رفع الأصول والإصدارات وإرسالها للمراجعة (حسب الصلاحية)', en: 'Upload assets/versions & submit for review (if permitted)' }, enabled: true },
      { id: 'p-mem-4', label: { ar: 'إضافة التعليقات ومتابعة مؤشرات التقدم', en: 'Post comments & view progress indicators' }, enabled: true },
    ],
  },
];

export const ADMIN_PLATFORM_GROWTH = [
  { month: { ar: 'أغسطس', en: 'Aug' }, users: 24, projects: 6 },
  { month: { ar: 'سبتمبر', en: 'Sep' }, users: 46, projects: 11 },
  { month: { ar: 'أكتوبر', en: 'Oct' }, users: 71, projects: 17 },
  { month: { ar: 'نوفمبر', en: 'Nov' }, users: 94, projects: 23 },
];

export interface DemoInviteOffer {
  code: string;
  project: Project;
  team: Team;
}

export const DEMO_INVITE_OFFERS: DemoInviteOffer[] = [
  {
    code: 'AGGA-PIXEL-2026',
    team: {
      id: 'team-pixel',
      projectId: 'proj-pixel-forge',
      name: { ar: 'فريق Pixel Forge', en: 'Pixel Forge Squad' },
      description: {
        ar: 'فريق تطوير لعبة أركيد ثنائية الأبعاد ومؤثرات بصرية.',
        en: '2D arcade game & pixel art asset development squad.',
      },
      inviteCode: 'AGGA-PIXEL-2026',
      inviteActive: true,
      createdAt: '2026-10-10',
    },
    project: {
      id: 'proj-pixel-forge',
      teamId: 'team-pixel',
      name: { ar: 'Pixel Forge Arena', en: 'Pixel Forge Arena' },
      description: {
        ar: 'مشروع لعبة ساحة قتال ثنائية الأبعاد تشمل رسوميات بكسل ومؤثرات صوتية وسكربتات حركة.',
        en: '2D arena combat game featuring sprite sheets, audio cues, and movement scripts.',
      },
      iconKey: 'layers',
      accentColor: '#0d9488',
      managerId: 'usr-5',
      status: 'active',
      startDate: '2026-10-10',
      endDate: '2027-02-28',
      createdAt: '2026-10-10',
      progress: 41,
    },
  },
  {
    code: 'AGGA-REALM-2026',
    team: {
      id: 'team-realm',
      projectId: 'proj-mystic-realm',
      name: { ar: 'فريق Mystic Realm', en: 'Mystic Realm Studio' },
      description: {
        ar: 'فريق إنتاج بيئات ثلاثية الأبعاد وموسيقى تصويرية.',
        en: '3D environment art and soundtrack production team.',
      },
      inviteCode: 'AGGA-REALM-2026',
      inviteActive: true,
      createdAt: '2026-10-18',
    },
    project: {
      id: 'proj-mystic-realm',
      teamId: 'team-realm',
      name: { ar: 'Mystic Realm Environments', en: 'Mystic Realm Environments' },
      description: {
        ar: 'حزمة بيئات خيالية ثلاثية الأبعاد وإضاءة ومؤثرات بيئية مخصصة لمحركات الألعاب.',
        en: 'Fantasy 3D environment asset pack with modular terrain, lighting, and ambient audio.',
      },
      iconKey: 'box',
      accentColor: '#6366f1',
      managerId: 'usr-2',
      status: 'active',
      startDate: '2026-10-18',
      endDate: '2027-03-15',
      createdAt: '2026-10-18',
      progress: 33,
    },
  },
];
