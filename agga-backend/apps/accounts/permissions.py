from rest_framework.permissions import BasePermission
from apps.accounts.models import User


class IsActiveUser(BasePermission):
    message = 'Account must be active.'

    def has_permission(self, request, view):
        user = request.user
        return bool(
            user
            and user.is_authenticated
            and user.is_active
            and user.status == User.AccountStatus.ACTIVE
        )


class IsSystemAdmin(BasePermission):
    message = 'System Administrator privileges are required.'

    def has_permission(self, request, view):
        user = request.user
        return bool(
            user
            and user.is_authenticated
            and user.is_active
            and user.status == User.AccountStatus.ACTIVE
            and user.platform_role == User.PlatformRole.SYSTEM_ADMIN
        )
