import uuid
from django.conf import settings
from django.db import models
from apps.projects.models import Project


def _gen(prefix: str) -> str:
    return f"{prefix}-{uuid.uuid4().hex[:8]}"


def gen_review_id():
    return _gen('rev')


def gen_comment_id():
    return _gen('cmt')


def gen_activity_id():
    return _gen('act')


class AssetReview(models.Model):
    class Status(models.TextChoices):
        PENDING = 'pending', 'Pending'
        CHANGES_REQUESTED = 'changes_requested', 'Changes Requested'
        APPROVED = 'approved', 'Approved'

    id = models.CharField(max_length=40, primary_key=True, default=gen_review_id, editable=False)
    project = models.ForeignKey(Project, on_delete=models.CASCADE, related_name='reviews')
    asset = models.ForeignKey('assets.Asset', on_delete=models.CASCADE, related_name='reviews')
    task = models.ForeignKey('tasks.Task', on_delete=models.SET_NULL, null=True, blank=True, related_name='reviews')
    submitted_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        related_name='submitted_reviews',
    )
    reviewer = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='assigned_reviews',
    )
    version_number = models.CharField(max_length=30, default='v1.0')
    status = models.CharField(max_length=25, choices=Status.choices, default=Status.PENDING)
    comments = models.TextField(blank=True, default='')
    comments_en = models.TextField(blank=True, default='')
    review_date = models.DateField(auto_now=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-created_at']


class Comment(models.Model):
    id = models.CharField(max_length=40, primary_key=True, default=gen_comment_id, editable=False)
    project = models.ForeignKey(Project, on_delete=models.CASCADE, related_name='comments')
    task = models.ForeignKey('tasks.Task', on_delete=models.SET_NULL, null=True, blank=True, related_name='comments')
    asset = models.ForeignKey('assets.Asset', on_delete=models.SET_NULL, null=True, blank=True, related_name='comments')
    author = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        related_name='comments',
    )
    topic = models.CharField(max_length=200)
    topic_en = models.CharField(max_length=200, blank=True, default='')
    content = models.TextField()
    content_en = models.TextField(blank=True, default='')
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-created_at']


class ActivityLog(models.Model):
    class ActionType(models.TextChoices):
        ASSET_UPLOADED = 'asset_uploaded', 'Asset Uploaded'
        VERSION_RESTORED = 'version_restored', 'Version Restored'
        TASK_UPDATED = 'task_updated', 'Task Updated'
        REVIEW_APPROVED = 'review_approved', 'Review Approved'
        REVIEW_REQUESTED = 'review_requested', 'Review Requested'
        DEPENDENCY_LINKED = 'dependency_linked', 'Dependency Linked'
        MEMBER_JOINED = 'member_joined', 'Member Joined'
        PROJECT_UPDATED = 'project_updated', 'Project Updated'

    id = models.CharField(max_length=40, primary_key=True, default=gen_activity_id, editable=False)
    project = models.ForeignKey(Project, on_delete=models.CASCADE, related_name='activities')
    actor = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        related_name='activities',
    )
    action_type = models.CharField(max_length=30, choices=ActionType.choices)
    description_ar = models.TextField()
    description_en = models.TextField(blank=True, default='')
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-created_at']
