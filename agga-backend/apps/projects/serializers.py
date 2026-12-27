from rest_framework import serializers
from apps.common import localized
from apps.projects.models import Project, ProjectPhase, Team, TeamMember


class TeamSerializer(serializers.ModelSerializer):
    projectId = serializers.CharField(source='project_id')
    name = serializers.SerializerMethodField()
    description = serializers.SerializerMethodField()
    inviteCode = serializers.CharField(source='invite_code')
    inviteActive = serializers.BooleanField(source='invite_active')
    createdAt = serializers.SerializerMethodField()

    class Meta:
        model = Team
        fields = ['id', 'projectId', 'name', 'description', 'inviteCode', 'inviteActive', 'createdAt']

    def get_name(self, obj: Team):
        return localized(obj.name, obj.name_en)

    def get_description(self, obj: Team):
        return localized(obj.description, obj.description_en)

    def get_createdAt(self, obj: Team):
        return obj.created_at.strftime('%Y-%m-%d') if obj.created_at else ''


class TeamMemberSerializer(serializers.ModelSerializer):
    teamId = serializers.CharField(source='team_id')
    userId = serializers.CharField(source='user_id')
    projectRole = serializers.CharField(source='project_role')
    roleInTeam = serializers.SerializerMethodField()
    permissions = serializers.SerializerMethodField()
    joinedAt = serializers.DateField(source='joined_at', format='%Y-%m-%d')

    class Meta:
        model = TeamMember
        fields = ['id', 'teamId', 'userId', 'projectRole', 'roleInTeam', 'permissions', 'joinedAt']

    def get_roleInTeam(self, obj: TeamMember):
        return localized(obj.role_in_team, obj.role_in_team_en)

    def get_permissions(self, obj: TeamMember):
        return {
            'canUploadAssets': obj.can_upload_assets,
            'canCreateVersions': obj.can_create_versions,
            'canEditTaskStatus': obj.can_edit_task_status,
            'canComment': obj.can_comment,
            'canViewProgress': obj.can_view_progress,
            'canDeleteAssets': obj.can_delete_assets,
        }


class ProjectSerializer(serializers.ModelSerializer):
    teamId = serializers.SerializerMethodField()
    name = serializers.SerializerMethodField()
    description = serializers.SerializerMethodField()
    iconKey = serializers.CharField(source='icon_key')
    accentColor = serializers.CharField(source='accent_color')
    managerId = serializers.CharField(source='manager_id')
    startDate = serializers.DateField(source='start_date', format='%Y-%m-%d')
    endDate = serializers.DateField(source='end_date', format='%Y-%m-%d')
    createdAt = serializers.SerializerMethodField()
    suspensionReason = serializers.SerializerMethodField()

    class Meta:
        model = Project
        fields = [
            'id',
            'teamId',
            'name',
            'description',
            'iconKey',
            'accentColor',
            'managerId',
            'status',
            'startDate',
            'endDate',
            'createdAt',
            'progress',
            'suspensionReason',
        ]

    def get_teamId(self, obj: Project):
        return obj.team.id if hasattr(obj, 'team') else ''

    def get_name(self, obj: Project):
        return localized(obj.name, obj.name_en)

    def get_description(self, obj: Project):
        return localized(obj.description, obj.description_en)

    def get_createdAt(self, obj: Project):
        return obj.created_at.strftime('%Y-%m-%d') if obj.created_at else ''

    def get_suspensionReason(self, obj: Project):
        if not obj.suspension_reason and not obj.suspension_reason_en:
            return None
        return localized(obj.suspension_reason, obj.suspension_reason_en)


class ProjectPhaseSerializer(serializers.ModelSerializer):
    projectId = serializers.CharField(source='project_id')
    name = serializers.SerializerMethodField()
    startDate = serializers.DateField(source='start_date', format='%Y-%m-%d')
    endDate = serializers.DateField(source='end_date', format='%Y-%m-%d')

    class Meta:
        model = ProjectPhase
        fields = ['id', 'projectId', 'name', 'startDate', 'endDate', 'status', 'progress']

    def get_name(self, obj: ProjectPhase):
        return localized(obj.name, obj.name_en)
