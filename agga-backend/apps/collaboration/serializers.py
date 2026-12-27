from rest_framework import serializers
from apps.collaboration.models import ActivityLog, AssetReview, Comment
from apps.common import localized


class AssetReviewSerializer(serializers.ModelSerializer):
    projectId = serializers.CharField(source='project_id')
    assetId = serializers.CharField(source='asset_id')
    taskId = serializers.SerializerMethodField()
    submittedBy = serializers.SerializerMethodField()
    reviewerId = serializers.SerializerMethodField()
    versionNumber = serializers.CharField(source='version_number')
    comments = serializers.SerializerMethodField()
    reviewDate = serializers.DateField(source='review_date', format='%Y-%m-%d')

    class Meta:
        model = AssetReview
        fields = [
            'id',
            'projectId',
            'assetId',
            'taskId',
            'submittedBy',
            'reviewerId',
            'versionNumber',
            'status',
            'comments',
            'reviewDate',
        ]

    def get_taskId(self, obj: AssetReview):
        return obj.task_id or None

    def get_submittedBy(self, obj: AssetReview):
        return obj.submitted_by_id or ''

    def get_reviewerId(self, obj: AssetReview):
        return obj.reviewer_id or ''

    def get_comments(self, obj: AssetReview):
        return localized(obj.comments, obj.comments_en)


class CommentSerializer(serializers.ModelSerializer):
    projectId = serializers.CharField(source='project_id')
    taskId = serializers.SerializerMethodField()
    assetId = serializers.SerializerMethodField()
    authorId = serializers.SerializerMethodField()
    topic = serializers.SerializerMethodField()
    content = serializers.SerializerMethodField()
    createdAt = serializers.SerializerMethodField()

    class Meta:
        model = Comment
        fields = [
            'id',
            'projectId',
            'taskId',
            'assetId',
            'authorId',
            'topic',
            'content',
            'createdAt',
        ]

    def get_taskId(self, obj: Comment):
        return obj.task_id or None

    def get_assetId(self, obj: Comment):
        return obj.asset_id or None

    def get_authorId(self, obj: Comment):
        return obj.author_id or ''

    def get_topic(self, obj: Comment):
        return localized(obj.topic, obj.topic_en)

    def get_content(self, obj: Comment):
        return localized(obj.content, obj.content_en)

    def get_createdAt(self, obj: Comment):
        return obj.created_at.strftime('%Y-%m-%d %H:%M') if obj.created_at else ''


class ActivityLogSerializer(serializers.ModelSerializer):
    projectId = serializers.CharField(source='project_id')
    actorId = serializers.SerializerMethodField()
    actionType = serializers.CharField(source='action_type')
    description = serializers.SerializerMethodField()
    createdAt = serializers.SerializerMethodField()

    class Meta:
        model = ActivityLog
        fields = ['id', 'projectId', 'actorId', 'actionType', 'description', 'createdAt']

    def get_actorId(self, obj: ActivityLog):
        return obj.actor_id or ''

    def get_description(self, obj: ActivityLog):
        return localized(obj.description_ar, obj.description_en)

    def get_createdAt(self, obj: ActivityLog):
        return obj.created_at.strftime('%Y-%m-%d %H:%M') if obj.created_at else ''
