from django.urls import path
from apps.projects.views import (
    JoinProjectByInviteView,
    ProjectDetailView,
    ProjectListCreateView,
    ProjectPhaseDetailView,
    ProjectPhaseListCreateView,
    TeamInviteView,
    TeamMemberDetailView,
    TeamMemberListCreateView,
)

urlpatterns = [
    path('', ProjectListCreateView.as_view(), name='project-list-create'),
    path('join/', JoinProjectByInviteView.as_view(), name='project-join'),
    path('<str:project_id>/', ProjectDetailView.as_view(), name='project-detail'),
    path('<str:project_id>/team/', TeamInviteView.as_view(), name='project-team-invite'),
    path('<str:project_id>/members/', TeamMemberListCreateView.as_view(), name='project-members'),
    path('<str:project_id>/members/<str:member_id>/', TeamMemberDetailView.as_view(), name='project-member-detail'),
    path('<str:project_id>/phases/', ProjectPhaseListCreateView.as_view(), name='project-phases'),
    path('<str:project_id>/phases/<str:phase_id>/', ProjectPhaseDetailView.as_view(), name='project-phase-detail'),
]
