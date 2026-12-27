from django.urls import path
from apps.tasks.views import TaskDetailView, TaskListCreateView

urlpatterns = [
    path('', TaskListCreateView.as_view(), name='task-list-create'),
    path('<str:task_id>/', TaskDetailView.as_view(), name='task-detail'),
]
