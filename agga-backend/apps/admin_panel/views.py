from rest_framework import status
from rest_framework.response import Response
from rest_framework.views import APIView

from apps.accounts.models import PlatformRoleDefinition, User
from apps.accounts.permissions import IsSystemAdmin
from apps.accounts.serializers import PlatformRoleDefinitionSerializer, UserSerializer
from apps.assets.models import Asset
from apps.common import extract_text
from apps.projects.models import Project
from apps.projects.serializers import ProjectSerializer
from apps.tasks.models import Task


class AdminOverviewView(APIView):
    permission_classes = [IsSystemAdmin]

    def get(self, request):
        users = User.objects.all()
        projects = Project.objects.select_related('team').all()
        return Response({
            'stats': {
                'totalUsers': users.count(),
                'activeUsers': users.filter(status=User.AccountStatus.ACTIVE).count(),
                'suspendedUsers': users.filter(status=User.AccountStatus.SUSPENDED).count(),
                'pendingUsers': users.filter(status=User.AccountStatus.PENDING_VERIFICATION).count(),
                'totalProjects': projects.count(),
                'activeProjects': projects.filter(status=Project.Status.ACTIVE).count(),
                'suspendedProjects': projects.filter(status=Project.Status.SUSPENDED).count(),
                'underReviewProjects': projects.filter(status=Project.Status.UNDER_REVIEW).count(),
                'totalAssets': Asset.objects.count(),
                'totalTasks': Task.objects.count(),
            },
            'users': UserSerializer(users, many=True).data,
            'projects': ProjectSerializer(projects, many=True).data,
            'roles': PlatformRoleDefinitionSerializer(PlatformRoleDefinition.objects.all(), many=True).data,
        })


class AdminUserListView(APIView):
    permission_classes = [IsSystemAdmin]

    def get(self, request):
        qs = User.objects.all()
        status_filter = request.query_params.get('status')
        if status_filter:
            qs = qs.filter(status=status_filter)
        return Response(UserSerializer(qs, many=True).data)


class AdminUserStatusUpdateView(APIView):
    permission_classes = [IsSystemAdmin]

    def patch(self, request, user_id: str):
        target = User.objects.filter(pk=user_id).first()
        if not target:
            return Response({'detail': 'User not found.'}, status=status.HTTP_404_NOT_FOUND)
        if target.id == request.user.id:
            return Response(
                {'detail': 'System Administrators cannot change their own account status.'},
                status=status.HTTP_400_BAD_REQUEST,
            )
        new_status = request.data.get('status')
        if new_status not in dict(User.AccountStatus.choices):
            return Response({'detail': 'Invalid account status.'}, status=status.HTTP_400_BAD_REQUEST)
        target.status = new_status
        target.save()
        return Response(UserSerializer(target).data)


class AdminRoleListView(APIView):
    permission_classes = [IsSystemAdmin]

    def get(self, request):
        roles = PlatformRoleDefinition.objects.all()
        return Response(PlatformRoleDefinitionSerializer(roles, many=True).data)


class AdminRolePermissionToggleView(APIView):
    permission_classes = [IsSystemAdmin]

    def patch(self, request, role_id: str, permission_id: str):
        role = PlatformRoleDefinition.objects.filter(pk=role_id).first()
        if not role:
            return Response({'detail': 'Role not found.'}, status=status.HTTP_404_NOT_FOUND)

        updated = False
        next_perms = []
        for perm in role.permissions:
            if perm.get('id') == permission_id:
                next_perms.append({**perm, 'enabled': not bool(perm.get('enabled'))})
                updated = True
            else:
                next_perms.append(perm)

        if not updated:
            return Response({'detail': 'Permission not found on role.'}, status=status.HTTP_404_NOT_FOUND)

        role.permissions = next_perms
        role.save(update_fields=['permissions', 'updated_at'])
        return Response(PlatformRoleDefinitionSerializer(role).data)


class AdminProjectListView(APIView):
    permission_classes = [IsSystemAdmin]

    def get(self, request):
        qs = Project.objects.select_related('team').all()
        status_filter = request.query_params.get('status')
        if status_filter:
            qs = qs.filter(status=status_filter)
        return Response(ProjectSerializer(qs, many=True).data)


class AdminProjectStatusUpdateView(APIView):
    permission_classes = [IsSystemAdmin]

    def patch(self, request, project_id: str):
        project = Project.objects.select_related('team').filter(pk=project_id).first()
        if not project:
            return Response({'detail': 'Project not found.'}, status=status.HTTP_404_NOT_FOUND)
        new_status = request.data.get('status')
        if new_status not in dict(Project.Status.choices):
            return Response({'detail': 'Invalid project status.'}, status=status.HTTP_400_BAD_REQUEST)

        project.status = new_status
        if new_status == Project.Status.SUSPENDED:
            reason = extract_text(request.data.get('suspensionReason'))
            project.suspension_reason = reason
            project.suspension_reason_en = reason
        else:
            project.suspension_reason = ''
            project.suspension_reason_en = ''
        project.save()
        return Response(ProjectSerializer(project).data)
