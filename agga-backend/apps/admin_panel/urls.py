from django.urls import path
from apps.admin_panel.views import (
    AdminOverviewView,
    AdminProjectListView,
    AdminProjectStatusUpdateView,
    AdminRoleListView,
    AdminRolePermissionToggleView,
    AdminUserListView,
    AdminUserStatusUpdateView,
)

urlpatterns = [
    path('overview/', AdminOverviewView.as_view(), name='admin-overview'),
    path('users/', AdminUserListView.as_view(), name='admin-users'),
    path('users/<str:user_id>/status/', AdminUserStatusUpdateView.as_view(), name='admin-user-status'),
    path('roles/', AdminRoleListView.as_view(), name='admin-roles'),
    path('roles/<str:role_id>/permissions/<str:permission_id>/', AdminRolePermissionToggleView.as_view(), name='admin-role-perm-toggle'),
    path('projects/', AdminProjectListView.as_view(), name='admin-projects'),
    path('projects/<str:project_id>/status/', AdminProjectStatusUpdateView.as_view(), name='admin-project-status'),
]
