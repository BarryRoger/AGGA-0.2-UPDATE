from datetime import date
from django.core.management.base import BaseCommand
from django.db import transaction

from apps.accounts.models import PlatformRoleDefinition, User
from apps.ai_assistant.models import ReleaseNoteSummary
from apps.assets.models import Asset, AssetDependency, AssetVersion
from apps.collaboration.models import ActivityLog, AssetReview, Comment
from apps.projects.models import Project, ProjectPhase, Team, TeamMember
from apps.tasks.models import Task


class Command(BaseCommand):
    help = 'Seeds the AGGA database with realistic initial game development data (idempotent).'

    @transaction.atomic
    def handle(self, *args, **options):
        # 1. Users
        users_spec = [
            ('usr-1', 'ibrahim@agga-demo.io', 'agga2026', 'إبراهيم الحريبي', 'Ibrahim Al-Huraibi', 'إح', '#1d4ed8', 'user', 'active', 'قائد تطوير ومهندس أصول', 'Lead Developer & Asset Architect'),
            ('usr-2', 'khalid.a@agga-demo.io', 'agga2026', 'خالد عبدالكريم', 'Khalid Abdulkarim', 'خع', '#0891b2', 'user', 'active', 'مصمم مجسمات ثلاثية الأبعاد', '3D Character & Environment Artist'),
            ('usr-3', 'kahlan@agga-demo.io', 'agga2026', 'كهلان قربع', 'Kahlan Qorba', 'كق', '#0d9488', 'user', 'active', 'مبرمج محرك ألعاب ومؤثرات', 'Gameplay & Shader Programmer'),
            ('usr-4', 'khalid.t@agga-demo.io', 'agga2026', 'خالد الطهيف', 'Khalid Al-Tuhaif', 'خط', '#6366f1', 'user', 'active', 'مصمم صوتيات ومؤثرات سمعية', 'Audio & SFX Designer'),
            ('usr-5', 'ibrahim.r@agga-demo.io', 'agga2026', 'إبراهيم راجح', 'Ibrahim Rajeh', 'إر', '#0284c7', 'user', 'active', 'مدير إنتاج ألعاب مستقلة', 'Indie Game Producer'),
            ('usr-6', 'sara.m@agga-demo.io', 'agga2026', 'سارة المنصور', 'Sara Al-Mansour', 'سم', '#d97706', 'user', 'pending_verification', 'مصممة خامات وواجهات', 'Texture & UI Artist'),
            ('usr-7', 'tariq@agga-demo.io', 'agga2026', 'طارق العولقي', 'Tariq Al-Awlaqi', 'طع', '#dc2626', 'user', 'suspended', 'مطور نماذج أولية', 'Prototype Developer'),
            ('usr-admin', 'admin@agga-demo.io', 'admin2026', 'مسؤول منصة AGGA', 'AGGA Platform Admin', 'AD', '#0f172a', 'system_admin', 'active', 'مسؤول النظام والإشراف العام', 'System Administrator'),
        ]
        user_map = {}
        for uid, email, pwd, fn_ar, fn_en, init, color, role, st, sp_ar, sp_en in users_spec:
            u, created = User.objects.get_or_create(
                id=uid,
                defaults={
                    'email': email,
                    'full_name': fn_ar,
                    'full_name_en': fn_en,
                    'initials': init,
                    'avatar_color': color,
                    'platform_role': role,
                    'status': st,
                    'specialty': sp_ar,
                    'specialty_en': sp_en,
                    'is_staff': role == 'system_admin',
                    'is_superuser': role == 'system_admin',
                },
            )
            if created:
                u.set_password(pwd)
                u.save()
            user_map[uid] = u

        # 2. Platform Role Definitions
        roles_spec = [
            (
                'role-admin', 'system_admin', 'مسؤول النظام', 'System Administrator',
                'صلاحيات الإشراف العام على المنصة، إدارة الحسابات، الأدوار، ومراجعة المشاريع.',
                'Platform-wide oversight for user accounts, global roles, project moderation, and statistics.',
                [
                    {'id': 'p-adm-users', 'label': {'ar': 'إدارة حسابات المستخدمين وتفعيلها/تعليقها', 'en': 'Manage & suspend/activate user accounts'}, 'enabled': True},
                    {'id': 'p-adm-roles', 'label': {'ar': 'إدارة الأدوار والصلاحيات العامة', 'en': 'Manage global roles & permissions'}, 'enabled': True},
                    {'id': 'p-adm-projects', 'label': {'ar': 'مراجعة وتعليق المشاريع المخالفة', 'en': 'Review & suspend non-compliant projects'}, 'enabled': True},
                    {'id': 'p-adm-stats', 'label': {'ar': 'الاطلاع على إحصائيات المنصة الشاملة', 'en': 'View platform-wide analytics & growth'}, 'enabled': True},
                ],
            ),
            (
                'role-pm', 'project_manager', 'مدير المشروع', 'Project Manager',
                'إدارة كاملة للمشروع والفرق والمهام والأصول والاعتماديات ومراجعة المخرجات.',
                'Full control over project phases, teams, RBAC permissions, tasks, assets, dependencies, and reviews.',
                [
                    {'id': 'p-pm-team', 'label': {'ar': 'إدارة الفرق والدعوات وصلاحيات الأعضاء', 'en': 'Manage teams, invites & member RBAC'}, 'enabled': True},
                    {'id': 'p-pm-tasks', 'label': {'ar': 'إنشاء وتوزيع وتعديل وحذف المهام', 'en': 'Create, assign, update & delete tasks'}, 'enabled': True},
                    {'id': 'p-pm-assets', 'label': {'ar': 'إدارة الأصول الرقمية والاعتماديات والإصدارات', 'en': 'Manage digital assets, versions & dependencies'}, 'enabled': True},
                    {'id': 'p-pm-review', 'label': {'ar': 'مراجعة واعتماد أو طلب تعديل الأصول', 'en': 'Approve or request changes on asset reviews'}, 'enabled': True},
                ],
            ),
            (
                'role-member', 'project_member', 'عضو المشروع', 'Project Member',
                'تنفيذ المهام المسندة ورفع الأصول والإصدارات والمشاركة وفق الصلاحيات الممنوحة.',
                'Execute assigned tasks, upload assets/versions, and collaborate based on granted project RBAC.',
                [
                    {'id': 'p-mem-upload', 'label': {'ar': 'رفع أصول رقمية جديدة وإصدارات محدثة', 'en': 'Upload new digital assets & versions'}, 'enabled': True},
                    {'id': 'p-mem-tasks', 'label': {'ar': 'تحديث حالة المهام المسندة إليه', 'en': 'Update status of assigned tasks'}, 'enabled': True},
                    {'id': 'p-mem-comment', 'label': {'ar': 'إضافة التعليقات والملاحظات الفنية', 'en': 'Post technical comments & notes'}, 'enabled': True},
                    {'id': 'p-mem-delete', 'label': {'ar': 'حذف الأصول الرقمية (مقيد افتراضياً)', 'en': 'Delete digital assets (restricted by default)'}, 'enabled': False},
                ],
            ),
        ]
        for rid, code, nar, nen, dar, den, perms in roles_spec:
            PlatformRoleDefinition.objects.get_or_create(
                id=rid,
                defaults={
                    'code': code,
                    'name_ar': nar,
                    'name_en': nen,
                    'description_ar': dar,
                    'description_en': den,
                    'permissions': perms,
                },
            )

        # 3. Projects & Teams
        p1, _ = Project.objects.get_or_create(
            id='proj-game-assets',
            defaults={
                'name': 'Game Assets',
                'name_en': 'Game Assets',
                'description': 'منصة عمل لإدارة الأصول الرقمية الخاصة بتطوير الألعاب ومجسمات الشخصيات والبيئات.',
                'description_en': 'Dedicated workspace for managing game development digital assets, 3D rigs, shaders, and SFX.',
                'icon_key': 'gamepad',
                'accent_color': '#1d4ed8',
                'manager': user_map['usr-1'],
                'status': 'active',
                'start_date': date(2026, 9, 1),
                'end_date': date(2027, 2, 28),
                'progress': 68,
            },
        )
        t1, _ = Team.objects.get_or_create(
            id='team-1',
            defaults={
                'project': p1,
                'name': 'فريق أصول الألعاب الأساسي',
                'name_en': 'Core Game Assets Team',
                'description': 'فريق متعدد التخصصات يضم مصممي 3D ومبرمجي الألعاب ومهندسي الصوت.',
                'description_en': 'Cross-functional team of 3D artists, gameplay programmers, and sound engineers.',
                'invite_code': 'AGGA-GAME-2026',
                'invite_active': True,
            },
        )

        p2, _ = Project.objects.get_or_create(
            id='proj-desert-odyssey',
            defaults={
                'name': 'Desert Odyssey RPG',
                'name_en': 'Desert Odyssey RPG',
                'description': 'مشروع لعبة تقمص أدوار ثلاثية الأبعاد ببيئة صحراوية مفتوحة ونظام إضاءة ديناميكي.',
                'description_en': 'Open-world 3D desert RPG with dynamic lighting and procedural environments.',
                'icon_key': 'sparkles',
                'accent_color': '#0891b2',
                'manager': user_map['usr-5'],
                'status': 'active',
                'start_date': date(2026, 10, 1),
                'end_date': date(2027, 4, 15),
                'progress': 42,
            },
        )
        t2, _ = Team.objects.get_or_create(
            id='team-2',
            defaults={
                'project': p2,
                'name': 'فريق رحلة الصحراء',
                'name_en': 'Desert Odyssey Studio',
                'description': 'فريق تطوير البيئات والشخصيات للعبة Desert Odyssey.',
                'description_en': 'Environment and character production squad for Desert Odyssey.',
                'invite_code': 'AGGA-DESERT-2026',
                'invite_active': True,
            },
        )

        p3, _ = Project.objects.get_or_create(
            id='proj-neon-racer',
            defaults={
                'name': 'Neon Drift Arcade',
                'name_en': 'Neon Drift Arcade',
                'description': 'لعبة سباقات أركيد سريعة بمسارات نيون ومؤثرات بصرية عالية التباين.',
                'description_en': 'Fast-paced arcade racing title with neon tracks and high-contrast VFX.',
                'icon_key': 'layers',
                'accent_color': '#6366f1',
                'manager': user_map['usr-2'],
                'status': 'under_review',
                'start_date': date(2026, 11, 1),
                'end_date': date(2027, 5, 1),
                'progress': 25,
            },
        )
        t3, _ = Team.objects.get_or_create(
            id='team-3',
            defaults={
                'project': p3,
                'name': 'فريق سباقات النيون',
                'name_en': 'Neon Drift Squad',
                'description': 'فريق المركبات والمضامير.',
                'description_en': 'Vehicles and track geometry squad.',
                'invite_code': 'AGGA-NEON-2026',
                'invite_active': True,
            },
        )

        # 4. Memberships (Ibrahim is PM in Game Assets AND Member in Desert Odyssey!)
        memberships_spec = [
            ('tm-1', t1, 'usr-1', 'project_manager', 'مدير المشروع', 'Project Manager', True, True, True, True, True, True),
            ('tm-2', t1, 'usr-2', 'project_member', 'مصمم 3D رئيسي', 'Lead 3D Artist', True, True, True, True, True, False),
            ('tm-3', t1, 'usr-3', 'project_member', 'مبرمج شيدر وأنظمة', 'Shader & Gameplay Dev', True, True, True, True, True, False),
            ('tm-4', t1, 'usr-4', 'project_member', 'مهندس صوتيات', 'Audio Designer', True, True, True, True, True, False),
            ('tm-5', t2, 'usr-5', 'project_manager', 'مدير المشروع', 'Project Manager', True, True, True, True, True, True),
            ('tm-6', t2, 'usr-1', 'project_member', 'مهندس أصول ومراجع فني', 'Asset Architect & Reviewer', True, True, True, True, True, False),
            ('tm-7', t3, 'usr-2', 'project_manager', 'مدير المشروع', 'Project Manager', True, True, True, True, True, True),
        ]
        for mid, team, uid, role, rar, ren, p_up, p_ver, p_tsk, p_cmt, p_prg, p_del in memberships_spec:
            TeamMember.objects.get_or_create(
                id=mid,
                defaults={
                    'team': team,
                    'user': user_map[uid],
                    'project_role': role,
                    'role_in_team': rar,
                    'role_in_team_en': ren,
                    'can_upload_assets': p_up,
                    'can_create_versions': p_ver,
                    'can_edit_task_status': p_tsk,
                    'can_comment': p_cmt,
                    'can_view_progress': p_prg,
                    'can_delete_assets': p_del,
                },
            )

        # 5. Phases
        phases_spec = [
            ('ph-1', p1, 'التخطيط وبناء الهيكل', 'Pre-Production & Pipeline', date(2026, 9, 1), date(2026, 10, 10), 'completed', 100),
            ('ph-2', p1, 'إنتاج الشخصيات والبيئات', 'Characters & Environment Production', date(2026, 10, 11), date(2026, 12, 20), 'in_progress', 72),
            ('ph-3', p1, 'الدمج والمراجعة النهائية', 'Integration & Final QA', date(2026, 12, 21), date(2027, 2, 28), 'upcoming', 15),
        ]
        for phid, proj, nar, nen, sd, ed, st, prg in phases_spec:
            ProjectPhase.objects.get_or_create(
                id=phid,
                defaults={'project': proj, 'name': nar, 'name_en': nen, 'start_date': sd, 'end_date': ed, 'status': st, 'progress': prg},
            )

        # 6. Assets & Versions
        assets_spec = [
            ('ast-1', p1, 'HeroKnight_Rig.glb', 'مجسم الفارس الرئيسي', 'Hero Knight 3D Rig', '3d_model', '.glb', 4820, 'v2.1', 'approved', ['character', 'rigged', 'pbr'], ['3d-mesh', 'knight'], 'usr-2', 'مجسم شخصية الفارس الرئيسي مع عظام التحريك الكاملة.', 'Main playable knight character mesh with full animation rig.', 'healthy', ''),
            ('ast-2', p1, 'KnightArmor_PBR_4K.png', 'خامات درع الفارس 4K', 'Knight Armor PBR Texture', 'image', '.png', 3240, 'v1.4', 'approved', ['texture', 'pbr', '4k'], ['armor', 'texture'], 'usr-2', 'خامات Albedo وRoughness عالية الدقة لدرع الفارس.', 'High-res PBR Albedo & Roughness texture atlas for Hero Knight.', 'healthy', ''),
            ('ast-3', p1, 'CombatController.cs', 'برمجة نظام القتال', 'Combat Controller Script', 'code', '.cs', 48, 'v1.8', 'in_review', ['gameplay', 'c#', 'combat'], ['script', 'combat'], 'usr-3', 'سكربت التحكم بحركات القتال وتوقيت الضربات والمؤثرات الصوتية.', 'Core C# combat state machine triggering animations and SFX.', 'healthy', 'using UnityEngine;\n\npublic class CombatController : MonoBehaviour {\n  public AudioClip swordSlashSfx;\n  public void TriggerSlash() {\n    // Linked to SwordSlash_SFX.wav & HeroKnight_Rig.glb\n  }\n}'),
            ('ast-4', p1, 'SwordSlash_SFX.wav', 'مؤثر صوت ضربة السيف', 'Sword Slash SFX', 'audio', '.wav', 960, 'v1.2', 'changes_requested', ['audio', 'sfx', 'combat'], ['sfx', 'sword'], 'usr-4', 'مؤثر صوتي عالي النقاء لضربة السيف المعدني.', 'Crisp metallic sword slash sound effect (48kHz WAV).', 'warning', ''),
        ]
        asset_map = {}
        for aid, proj, name, dar, den, ftype, ext, size, ver, st, tags, aitags, upid, descar, descen, health, snip in assets_spec:
            a, _ = Asset.objects.get_or_create(
                id=aid,
                defaults={
                    'project': proj, 'name': name, 'display_name': dar, 'display_name_en': den,
                    'file_type': ftype, 'extension': ext, 'file_size_kb': size, 'current_version': ver,
                    'status': st, 'tags': tags, 'ai_suggested_tags': aitags, 'uploaded_by': user_map[upid],
                    'description': descar, 'description_en': descen, 'health_status': health, 'preview_snippet': snip,
                },
            )
            asset_map[aid] = a
            AssetVersion.objects.get_or_create(
                id=f'ver-{aid}-1',
                defaults={
                    'asset': a, 'version_number': ver, 'file_size_kb': size, 'file_size_bytes': size * 1024,
                    'upload_status': 'ready', 'uploaded_by': user_map[upid],
                    'notes': f'الإصدار الحالي {ver}', 'notes_en': f'Current version {ver}', 'is_current': True,
                },
            )

        # 7. Dependencies
        deps_spec = [
            ('dep-1', p1, 'ast-1', 'ast-2', 'uses_texture', 'مجسم الفارس يعتمد على خامات الدرع 4K.', 'HeroKnight_Rig.glb uses KnightArmor_PBR_4K.png.'),
            ('dep-2', p1, 'ast-3', 'ast-1', 'references_model', 'سكربت القتال يتحكم بمجسم الفارس.', 'CombatController.cs references HeroKnight_Rig.glb.'),
            ('dep-3', p1, 'ast-3', 'ast-4', 'triggers_audio', 'سكربت القتال يشغل مؤثر صوت السيف.', 'CombatController.cs triggers SwordSlash_SFX.wav.'),
        ]
        for did, proj, s_id, t_id, dtype, dar, den in deps_spec:
            AssetDependency.objects.get_or_create(
                id=did,
                defaults={
                    'project': proj, 'source_asset': asset_map[s_id], 'target_asset': asset_map[t_id],
                    'type': dtype, 'description': dar, 'description_en': den,
                },
            )

        # 8. Tasks
        tasks_spec = [
            ('tsk-1', p1, 'تحسين إضاءة خامات الدرع', 'Optimize Knight Armor PBR Specular', 'مراجعة انعكاسات المعدن وتقليل حجم الذاكرة.', 'Tune metallic roughness and compress mipmaps.', 'completed', 'high', 'usr-2', date(2026, 12, 15), ['ast-1', 'ast-2']),
            ('tsk-2', p1, 'مراجعة كود نظام القتال', 'Review Combat State Machine', 'اختبار انتقالات الضربات وربطها بالصوت.', 'Verify slash combo transitions and SFX triggers.', 'in_review', 'urgent', 'usr-3', date(2026, 12, 29), ['ast-3', 'ast-4']),
            ('tsk-3', p1, 'تنقية ضوضاء مؤثر السيف', 'Denoise Sword Slash WAV Tail', 'إزالة الضوضاء الخلفية في آخر 0.3 ثانية.', 'Clean background hiss in final 300ms tail.', 'in_progress', 'medium', 'usr-4', date(2026, 12, 20), ['ast-4']),
            ('tsk-4', p1, 'تجهيز حزمة التصدير للمحرك', 'Prepare Engine Export Bundle', 'تجميع الأصول المعتمدة والتحقق من الاعتماديات.', 'Bundle approved assets and verify dependency graph.', 'todo', 'medium', 'usr-1', date(2027, 1, 10), ['ast-1', 'ast-3']),
        ]
        for tid, proj, tar, ten, dar, den, st, prio, aid, dd, linked in tasks_spec:
            t, created = Task.objects.get_or_create(
                id=tid,
                defaults={
                    'project': proj, 'title': tar, 'title_en': ten, 'description': dar, 'description_en': den,
                    'status': st, 'priority': prio, 'assignee': user_map[aid], 'due_date': dd,
                },
            )
            if created:
                t.linked_assets.set([asset_map[x] for x in linked])

        # 9. Reviews, Comments, Activity Logs, Release Notes
        AssetReview.objects.get_or_create(
            id='rev-1',
            defaults={
                'project': p1, 'asset': asset_map['ast-3'], 'submitted_by': user_map['usr-3'],
                'reviewer': user_map['usr-1'], 'version_number': 'v1.8', 'status': 'pending',
                'comments': 'تم تحديث توقيت استدعاء الصوتيات، بانتظار الاعتماد.',
                'comments_en': 'Updated SFX trigger timing, ready for final sign-off.',
            },
        )
        AssetReview.objects.get_or_create(
            id='rev-2',
            defaults={
                'project': p1, 'asset': asset_map['ast-4'], 'submitted_by': user_map['usr-4'],
                'reviewer': user_map['usr-1'], 'version_number': 'v1.2', 'status': 'changes_requested',
                'comments': 'يرجى تقليل الضوضاء الخلفية في نهاية المقطع.',
                'comments_en': 'Please reduce background noise floor in the tail.',
            },
        )
        Comment.objects.get_or_create(
            id='cmt-1',
            defaults={
                'project': p1, 'asset': asset_map['ast-1'], 'author': user_map['usr-2'],
                'topic': 'ملاحظة حول عدد المضلعات', 'topic_en': 'Polygon Budget Note',
                'content': 'تم تقليل عدد المضلعات إلى 18 ألف مثلث مع الحفاظ على تفاصيل الدرع.',
                'content_en': 'Reduced polycount to 18k tris while preserving armor silhouettes.',
            },
        )
        ActivityLog.objects.get_or_create(
            id='act-1',
            defaults={
                'project': p1, 'actor': user_map['usr-2'], 'action_type': 'asset_uploaded',
                'description_ar': 'رفع الإصدار v2.1 من مجسم الفارس الرئيسي HeroKnight_Rig.glb.',
                'description_en': 'Uploaded version v2.1 of HeroKnight_Rig.glb.',
            },
        )
        ReleaseNoteSummary.objects.get_or_create(
            id='rel-1',
            defaults={
                'project': p1,
                'period_ar': 'ملخص الأسبوع — ديسمبر 2026', 'period_en': 'Weekly Summary — Dec 2026',
                'title_ar': 'تقرير تقدم Game Assets', 'title_en': 'Game Assets Progress Digest',
                'highlights': [
                    {'ar': 'اعتماد مجسم الفارس وخامات 4K بنجاح.', 'en': 'Hero Knight 3D rig and 4K PBR textures approved.'},
                    {'ar': 'ربط 3 اعتماديات أساسية في مخطط الأصول.', 'en': 'Linked 3 core dependencies in the asset graph.'},
                ],
                'tips': [
                    {'ar': 'أنهِ مراجعة CombatController.cs وتعديل SwordSlash_SFX.wav قبل إغلاق المرحلة.', 'en': 'Complete CombatController.cs review and SwordSlash_SFX.wav cleanup before phase close.'},
                ],
            },
        )

        self.stdout.write(self.style.SUCCESS('AGGA database seeded successfully!'))
