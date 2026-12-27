from rest_framework.permissions import BasePermission
from apps.accounts.models import User
from apps.projects.models import Project, TeamMember


def resolve_project_membership(request, project_id: str):
    """
    Loads and caches the target Project and the requesting user's TeamMember record
    on the request object to avoid redundant DB queries across permission checks & views.
    """
    cached_id = getattr(request, '_agga_project_id', None)
    if cached_id == project_id:
        return getattr(request, 'agga_project', None), getattr(request, 'agga_membership', None)

    project = Project.objects.select_related('team').filter(pk=project_id).first()
    membership = None
    if project and hasattr(project, 'team') and request.user.is_authenticated:
        membership = TeamMember.objects.filter(
            team=project.team,
            user=request.user,
        ).first()

    request._agga_project_id = project_id
    request.agga_project = project
    request.agga_membership = membership
    return project, membership


class IsActiveProjectMember(BasePermission):
    """
    Verifies that:
    1. User is authenticated and active.
    2. Target project exists and is NOT suspended.
    3. User is a member of the project's team.
    Note: System Admins do not automatically gain project workspace access unless they are members.
    """
    message = 'You do not have active membership access to this project.'

    def has_permission(self, request, view):
        user = request.user
        if not (user and user.is_authenticated and user.status == User.AccountStatus.ACTIVE):
            return False
        project_id = view.kwargs.get('project_id')
        if not project_id:
            return False
        project, membership = resolve_project_membership(request, project_id)
        if not project:
            self.message = 'Project not found.'
            return False
        if project.status == Project.Status.SUSPENDED:
            self.message = 'This project is currently suspended.'
            return False
        return membership is not None


class IsProjectManager(IsActiveProjectMember):
    message = 'Project Manager privileges are required for this action.'

    def has_permission(self, request, view):
        if not super().has_permission(request, view):
            return False
        membership: TeamMember = request.agga_membership
        return membership.project_role == TeamMember.ProjectRole.PROJECT_MANAGER


def has_project_permission(permission_field: str):
    """
    Factory for granular RBAC permission checks inside a project.
    Project Managers are always permitted; Project Members must have the specific boolean enabled.
    """

    class _HasProjectPermission(IsActiveProjectMember):
        message = f'Missing required project permission: {permission_field}.'

        def has_permission(self, request, view):
            if not super().has_permission(request, view):
                return False
            membership: TeamMember = request.agga_membership
            if membership.project_role == TeamMember.ProjectRole.PROJECT_MANAGER:
                return True
            return bool(getattr(membership, permission_field, False))

    _HasProjectPermission.__name__ = f"HasProjectPermission_{permission_field}"
    return _HasProjectPermission
