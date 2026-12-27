from datetime import date
from django.db import transaction
from rest_framework import status
from rest_framework.response import Response
from rest_framework.views import APIView

from apps.accounts.models import User
from apps.accounts.permissions import IsActiveUser
from apps.common import extract_text
from apps.projects.models import Project, ProjectPhase, Team, TeamMember, gen_invite_code
from apps.projects.permissions import IsActiveProjectMember, IsProjectManager
from apps.projects.serializers import (
    ProjectPhaseSerializer,
    ProjectSerializer,
    TeamMemberSerializer,
    TeamSerializer,
)


def _log_project_activity(project: Project, actor: User, action_type: str, ar_desc: str, en_desc: str):
    from apps.collaboration.models import ActivityLog
    ActivityLog.objects.create(
        project=project,
        actor=actor,
        action_type=action_type,
        description_ar=ar_desc,
        description_en=en_desc,
    )


class ProjectListCreateView(APIView):
    permission_classes = [IsActiveUser]

    def get(self, request):
        user: User = request.user
        if user.platform_role == User.PlatformRole.SYSTEM_ADMIN:
            projects = Project.objects.select_related('team').all()
        else:
            projects = (
                Project.objects.select_related('team')
                .filter(team__members__user=user)
                .distinct()
            )

        teams = [p.team for p in projects if hasattr(p, 'team')]
        members = TeamMember.objects.filter(team__in=teams).select_related('user')

        return Response({
            'projects': ProjectSerializer(projects, many=True).data,
            'teams': TeamSerializer(teams, many=True).data,
            'teamMembers': TeamMemberSerializer(members, many=True).data,
        })

    @transaction.atomic
    def post(self, request):
        name = extract_text(request.data.get('name'))
        if not name:
            return Response({'detail': 'Project name is required.'}, status=status.HTTP_400_BAD_REQUEST)

        description = extract_text(request.data.get('description'))
        start_date = request.data.get('startDate') or date.today().isoformat()
        end_date = request.data.get('endDate') or '2027-03-30'
        icon_key = request.data.get('iconKey') or Project.IconKey.GAMEPAD
        accent_color = request.data.get('accentColor') or '#1d4ed8'

        project = Project.objects.create(
            name=name,
            name_en=name,
            description=description,
            description_en=description,
            icon_key=icon_key,
            accent_color=accent_color,
            manager=request.user,
            status=Project.Status.ACTIVE,
            start_date=start_date,
            end_date=end_date,
            progress=0,
        )
        team = Team.objects.create(
            project=project,
            name=f"فريق {name}",
            name_en=f"{name} Team",
            description=description,
            description_en=description,
            invite_active=True,
        )
        membership = TeamMember.objects.create(
            team=team,
            user=request.user,
            project_role=TeamMember.ProjectRole.PROJECT_MANAGER,
            role_in_team='مدير المشروع',
            role_in_team_en='Project Manager',
            can_upload_assets=True,
            can_create_versions=True,
            can_edit_task_status=True,
            can_comment=True,
            can_view_progress=True,
            can_delete_assets=True,
        )
        _log_project_activity(
            project,
            request.user,
            'project_updated',
            f'أنشأ المشروع الجديد "{name}".',
            f'Created new project "{name}".',
        )
        return Response(
            {
                'project': ProjectSerializer(project).data,
                'team': TeamSerializer(team).data,
                'membership': TeamMemberSerializer(membership).data,
            },
            status=status.HTTP_201_CREATED,
        )


class JoinProjectByInviteView(APIView):
    permission_classes = [IsActiveUser]

    @transaction.atomic
    def post(self, request):
        raw_code = str(request.data.get('inviteCode') or request.data.get('code') or '').strip().upper()
        if '/' in raw_code:
            raw_code = raw_code.rsplit('/', 1)[-1]
        if not raw_code:
            return Response({'detail': 'Invite code is required.', 'reason': 'invalid'}, status=status.HTTP_400_BAD_REQUEST)

        team = Team.objects.select_related('project').filter(invite_code__iexact=raw_code).first()
        if not team or not team.invite_active or team.project.status == Project.Status.SUSPENDED:
            return Response({'detail': 'Invalid or inactive invite code.', 'reason': 'invalid'}, status=status.HTTP_404_NOT_FOUND)

        if TeamMember.objects.filter(team=team, user=request.user).exists():
            return Response({'detail': 'You are already a member of this project.', 'reason': 'already_joined'}, status=status.HTTP_409_CONFLICT)

        membership = TeamMember.objects.create(
            team=team,
            user=request.user,
            project_role=TeamMember.ProjectRole.PROJECT_MEMBER,
            role_in_team='عضو مشروع',
            role_in_team_en='Project Member',
            can_upload_assets=True,
            can_create_versions=True,
            can_edit_task_status=True,
            can_comment=True,
            can_view_progress=True,
            can_delete_assets=False,
        )
        _log_project_activity(
            team.project,
            request.user,
            'member_joined',
            f'انضم {request.user.full_name} إلى المشروع عبر رمز الدعوة.',
            f'{request.user.full_name_en or request.user.full_name} joined the project via invite code.',
        )
        return Response(
            {
                'project': ProjectSerializer(team.project).data,
                'team': TeamSerializer(team).data,
                'membership': TeamMemberSerializer(membership).data,
            },
            status=status.HTTP_201_CREATED,
        )


class ProjectDetailView(APIView):
    def get_permissions(self):
        if self.request.method == 'GET':
            return [IsActiveProjectMember()]
        return [IsProjectManager()]

    def get(self, request, project_id: str):
        project: Project = request.agga_project
        team = project.team
        members = TeamMember.objects.filter(team=team).select_related('user')
        phases = ProjectPhase.objects.filter(project=project)
        return Response({
            'project': ProjectSerializer(project).data,
            'team': TeamSerializer(team).data,
            'teamMembers': TeamMemberSerializer(members, many=True).data,
            'phases': ProjectPhaseSerializer(phases, many=True).data,
        })

    def patch(self, request, project_id: str):
        project: Project = request.agga_project
        if 'name' in request.data:
            val = extract_text(request.data['name'])
            if val:
                project.name = val
                project.name_en = val
        if 'description' in request.data:
            val = extract_text(request.data['description'])
            project.description = val
            project.description_en = val
        if 'startDate' in request.data:
            project.start_date = request.data['startDate']
        if 'endDate' in request.data:
            project.end_date = request.data['endDate']
        if 'progress' in request.data:
            project.progress = max(0, min(100, int(request.data['progress'])))
        if 'status' in request.data and request.data['status'] in (
            Project.Status.ACTIVE,
            Project.Status.COMPLETED,
        ):
            project.status = request.data['status']
        if 'iconKey' in request.data:
            project.icon_key = request.data['iconKey']
        if 'accentColor' in request.data:
            project.accent_color = request.data['accentColor']
        project.save()
        _log_project_activity(
            project,
            request.user,
            'project_updated',
            f'حدّث إعدادات المشروع "{project.name}".',
            f'Updated project settings for "{project.name_en or project.name}".',
        )
        return Response(ProjectSerializer(project).data)

    def delete(self, request, project_id: str):
        project: Project = request.agga_project
        project.delete()
        return Response(status=status.HTTP_204_NO_CONTENT)


class TeamInviteView(APIView):
    permission_classes = [IsProjectManager]

    def patch(self, request, project_id: str):
        team: Team = request.agga_project.team
        if 'inviteActive' in request.data:
            team.invite_active = bool(request.data['inviteActive'])
        if request.data.get('regenerate'):
            team.invite_code = gen_invite_code()
        team.save()
        return Response(TeamSerializer(team).data)


class TeamMemberListCreateView(APIView):
    def get_permissions(self):
        if self.request.method == 'GET':
            return [IsActiveProjectMember()]
        return [IsProjectManager()]

    def get(self, request, project_id: str):
        members = TeamMember.objects.filter(team=request.agga_project.team)
        return Response(TeamMemberSerializer(members, many=True).data)

    def post(self, request, project_id: str):
        team: Team = request.agga_project.team
        user_id = request.data.get('userId')
        role_in_team = extract_text(request.data.get('roleInTeam')) or 'عضو مشروع'

        user = User.objects.filter(
            pk=user_id,
            platform_role=User.PlatformRole.USER,
            status=User.AccountStatus.ACTIVE,
        ).first()
        if not user:
            return Response({'detail': 'Active user not found.'}, status=status.HTTP_404_NOT_FOUND)

        if TeamMember.objects.filter(team=team, user=user).exists():
            return Response({'detail': 'User is already in this team.'}, status=status.HTTP_409_CONFLICT)

        member = TeamMember.objects.create(
            team=team,
            user=user,
            project_role=TeamMember.ProjectRole.PROJECT_MEMBER,
            role_in_team=role_in_team,
            role_in_team_en=role_in_team,
        )
        _log_project_activity(
            request.agga_project,
            request.user,
            'member_joined',
            f'أضاف {user.full_name} إلى فريق المشروع.',
            f'Added {user.full_name_en or user.full_name} to the project team.',
        )
        return Response(TeamMemberSerializer(member).data, status=status.HTTP_201_CREATED)


class TeamMemberDetailView(APIView):
    permission_classes = [IsProjectManager]

    def patch(self, request, project_id: str, member_id: str):
        member = TeamMember.objects.filter(pk=member_id, team=request.agga_project.team).first()
        if not member:
            return Response({'detail': 'Team member not found.'}, status=status.HTTP_404_NOT_FOUND)

        perms = request.data.get('permissions', request.data)
        perm_map = {
            'canUploadAssets': 'can_upload_assets',
            'canCreateVersions': 'can_create_versions',
            'canEditTaskStatus': 'can_edit_task_status',
            'canComment': 'can_comment',
            'canViewProgress': 'can_view_progress',
            'canDeleteAssets': 'can_delete_assets',
        }
        for camel, snake in perm_map.items():
            if camel in perms:
                setattr(member, snake, bool(perms[camel]))
        if 'roleInTeam' in request.data:
            val = extract_text(request.data['roleInTeam'])
            if val:
                member.role_in_team = val
                member.role_in_team_en = val
        member.save()
        return Response(TeamMemberSerializer(member).data)

    def delete(self, request, project_id: str, member_id: str):
        member = TeamMember.objects.filter(pk=member_id, team=request.agga_project.team).first()
        if not member:
            return Response({'detail': 'Team member not found.'}, status=status.HTTP_404_NOT_FOUND)
        if member.project_role == TeamMember.ProjectRole.PROJECT_MANAGER:
            return Response({'detail': 'Cannot remove the Project Manager.'}, status=status.HTTP_400_BAD_REQUEST)
        member.delete()
        return Response(status=status.HTTP_204_NO_CONTENT)


class ProjectPhaseListCreateView(APIView):
    def get_permissions(self):
        if self.request.method == 'GET':
            return [IsActiveProjectMember()]
        return [IsProjectManager()]

    def get(self, request, project_id: str):
        phases = ProjectPhase.objects.filter(project=request.agga_project)
        return Response(ProjectPhaseSerializer(phases, many=True).data)

    def post(self, request, project_id: str):
        name = extract_text(request.data.get('name'))
        if not name:
            return Response({'detail': 'Phase name is required.'}, status=status.HTTP_400_BAD_REQUEST)
        progress = max(0, min(100, int(request.data.get('progress', 0))))
        phase_status = (
            ProjectPhase.Status.COMPLETED
            if progress >= 100
            else ProjectPhase.Status.IN_PROGRESS
            if progress > 0
            else ProjectPhase.Status.UPCOMING
        )
        phase = ProjectPhase.objects.create(
            project=request.agga_project,
            name=name,
            name_en=name,
            start_date=request.data.get('startDate') or date.today().isoformat(),
            end_date=request.data.get('endDate') or date.today().isoformat(),
            status=request.data.get('status') or phase_status,
            progress=progress,
        )
        _log_project_activity(
            request.agga_project,
            request.user,
            'project_updated',
            f'أضاف المرحلة الزمنية "{name}".',
            f'Added timeline phase "{name}".',
        )
        return Response(ProjectPhaseSerializer(phase).data, status=status.HTTP_201_CREATED)


class ProjectPhaseDetailView(APIView):
    permission_classes = [IsProjectManager]

    def patch(self, request, project_id: str, phase_id: str):
        phase = ProjectPhase.objects.filter(pk=phase_id, project=request.agga_project).first()
        if not phase:
            return Response({'detail': 'Phase not found.'}, status=status.HTTP_404_NOT_FOUND)
        if 'status' in request.data:
            phase.status = request.data['status']
        if 'progress' in request.data:
            phase.progress = max(0, min(100, int(request.data['progress'])))
        if 'name' in request.data:
            val = extract_text(request.data['name'])
            if val:
                phase.name = val
                phase.name_en = val
        phase.save()
        return Response(ProjectPhaseSerializer(phase).data)

    def delete(self, request, project_id: str, phase_id: str):
        phase = ProjectPhase.objects.filter(pk=phase_id, project=request.agga_project).first()
        if not phase:
            return Response({'detail': 'Phase not found.'}, status=status.HTTP_404_NOT_FOUND)
        phase.delete()
        return Response(status=status.HTTP_204_NO_CONTENT)
