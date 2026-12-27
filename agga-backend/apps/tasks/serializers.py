from rest_framework import serializers
from apps.common import localized
from apps.tasks.models import Task


class TaskSerializer(serializers.ModelSerializer):
    projectId = serializers.CharField(source='project_id')
    title = serializers.SerializerMethodField()
    description = serializers.SerializerMethodField()
    assigneeId = serializers.SerializerMethodField()
    linkedAssetIds = serializers.SerializerMethodField()
    dueDate = serializers.DateField(source='due_date', format='%Y-%m-%d')
    isOverdue = serializers.BooleanField(source='is_overdue', read_only=True)
    createdAt = serializers.SerializerMethodField()

    class Meta:
        model = Task
        fields = [
            'id',
            'projectId',
            'title',
            'description',
            'status',
            'priority',
            'assigneeId',
            'linkedAssetIds',
            'dueDate',
            'isOverdue',
            'createdAt',
        ]

    def get_title(self, obj: Task):
        return localized(obj.title, obj.title_en)

    def get_description(self, obj: Task):
        return localized(obj.description, obj.description_en)

    def get_assigneeId(self, obj: Task):
        return obj.assignee_id or ''

    def get_linkedAssetIds(self, obj: Task):
        return list(obj.linked_assets.values_list('id', flat=True))

    def get_createdAt(self, obj: Task):
        return obj.created_at.strftime('%Y-%m-%d') if obj.created_at else ''
