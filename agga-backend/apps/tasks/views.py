from datetime import date
from rest_framework import status
from rest_framework.response import Response
from rest_framework.views import APIView

from apps.accounts.models import User
from apps.assets.models import Asset
from apps.collaboration.models import ActivityLog
from apps.common import extract_text
from apps.projects.models import TeamMember
from apps.projects.permissions import (
    IsActiveProjectMember,
    IsProjectManager,
    has_project_permission,
)
from apps.tasks.models import Task
from apps.tasks.serializers import TaskSerializer


class TaskListCreateView(APIView):
    def get_permissions(self):
        if self.request.method == 'GET':
            return [IsActiveProjectMember()]
        return [IsProjectManager()]

    def get(self, request, project_id: str):
        qs = Task.objects.filter(project=request.agga_project).prefetch_related('linked_assets')
        task_status = request.query_params.get('status')
        priority = request.query_params.get('priority')
        assignee = request.query_params.get('assigneeId')
        if task_status:
            qs = qs.filter(status=task_status)
        if priority:
            qs = qs.filter(priority=priority)
        if assignee:
            qs = qs.filter(assignee_id=assignee)
        return Response(TaskSerializer(qs, many=True).data)

    def post(self, request, project_id: str):
        title = extract_text(request.data.get('title'))
        if not title:
            return Response({'detail': 'Task title is required.'}, status=status.HTTP_400_BAD_REQUEST)

        description = extract_text(request.data.get('description'))
        priority = request.data.get('priority') or Task.Priority.MEDIUM
        due_date = request.data.get('dueDate') or date.today().isoformat()
        assignee_id = request.data.get('assigneeId')
        assignee = User.objects.filter(pk=assignee_id).first() if assignee_id else None

        task = Task.objects.create(
            project=request.agga_project,
            title=title,
            title_en=title,
            description=description,
            description_en=description,
            priority=priority,
            due_date=due_date,
            assignee=assignee,
        )

        linked_ids = request.data.get('linkedAssetIds') or []
        if linked_ids:
            valid_assets = Asset.objects.filter(project=request.agga_project, id__in=linked_ids)
            task.linked_assets.set(valid_assets)

        ActivityLog.objects.create(
            project=request.agga_project,
            actor=request.user,
            action_type='task_updated',
            description_ar=f'أنشأ المهمة الجديدة "{title}".',
            description_en=f'Created new task "{title}".',
        )
        return Response(TaskSerializer(task).data, status=status.HTTP_201_CREATED)


class TaskDetailView(APIView):
    def get_permissions(self):
        if self.request.method == 'GET':
            return [IsActiveProjectMember()]
        if self.request.method == 'PATCH':
            return [has_project_permission('can_edit_task_status')()]
        return [IsProjectManager()]

    def get(self, request, project_id: str, task_id: str):
        task = Task.objects.filter(pk=task_id, project=request.agga_project).prefetch_related('linked_assets').first()
        if not task:
            return Response({'detail': 'Task not found.'}, status=status.HTTP_404_NOT_FOUND)
        return Response(TaskSerializer(task).data)

    def patch(self, request, project_id: str, task_id: str):
        task = Task.objects.filter(pk=task_id, project=request.agga_project).first()
        if not task:
            return Response({'detail': 'Task not found.'}, status=status.HTTP_404_NOT_FOUND)

        membership: TeamMember = request.agga_membership
        is_pm = membership.project_role == TeamMember.ProjectRole.PROJECT_MANAGER

        # Project members can only update status of tasks assigned to them
        if not is_pm:
            if task.assignee_id != request.user.id:
                return Response(
                    {'detail': 'You can only update the status of tasks assigned to you.'},
                    status=status.HTTP_403_FORBIDDEN,
                )
            new_status = request.data.get('status')
            if new_status not in dict(Task.Status.choices):
                return Response({'detail': 'Valid task status is required.'}, status=status.HTTP_400_BAD_REQUEST)
            task.status = new_status
            task.save(update_fields=['status', 'updated_at'])
        else:
            if 'title' in request.data:
                val = extract_text(request.data['title'])
                if val:
                    task.title = val
                    task.title_en = val
            if 'description' in request.data:
                val = extract_text(request.data['description'])
                task.description = val
                task.description_en = val
            if 'status' in request.data:
                task.status = request.data['status']
            if 'priority' in request.data:
                task.priority = request.data['priority']
            if 'dueDate' in request.data:
                task.due_date = request.data['dueDate']
            if 'assigneeId' in request.data:
                aid = request.data['assigneeId']
                task.assignee = User.objects.filter(pk=aid).first() if aid else None
            task.save()
            if 'linkedAssetIds' in request.data:
                valid_assets = Asset.objects.filter(
                    project=request.agga_project,
                    id__in=request.data['linkedAssetIds'] or [],
                )
                task.linked_assets.set(valid_assets)

        ActivityLog.objects.create(
            project=request.agga_project,
            actor=request.user,
            action_type='task_updated',
            description_ar=f'حدّث حالة المهمة "{task.title}" إلى ({task.status}).',
            description_en=f'Updated task "{task.title_en or task.title}" status to ({task.status}).',
        )
        return Response(TaskSerializer(task).data)

    def delete(self, request, project_id: str, task_id: str):
        task = Task.objects.filter(pk=task_id, project=request.agga_project).first()
        if not task:
            return Response({'detail': 'Task not found.'}, status=status.HTTP_404_NOT_FOUND)
        task.delete()
        return Response(status=status.HTTP_204_NO_CONTENT)
