from django.urls import path
from apps.collaboration.views import (
    ActivityLogListView,
    CollaborationOverviewView,
    CommentDetailView,
    CommentListCreateView,
    ReviewDecisionView,
    ReviewListCreateView,
)

urlpatterns = [
    path('overview/', CollaborationOverviewView.as_view(), name='collab-overview'),
    path('reviews/', ReviewListCreateView.as_view(), name='collab-reviews'),
    path('reviews/<str:review_id>/', ReviewDecisionView.as_view(), name='collab-review-decision'),
    path('comments/', CommentListCreateView.as_view(), name='collab-comments'),
    path('comments/<str:comment_id>/', CommentDetailView.as_view(), name='collab-comment-detail'),
    path('activities/', ActivityLogListView.as_view(), name='collab-activities'),
]
