import uuid
from django.conf import settings
from django.db import models
from apps.projects.models import Project


def gen_asset_id():
    return f"ast-{uuid.uuid4().hex[:8]}"


def gen_version_id():
    return f"ver-{uuid.uuid4().hex[:8]}"


def gen_dependency_id():
    return f"dep-{uuid.uuid4().hex[:8]}"


class Asset(models.Model):
    class FileType(models.TextChoices):
        MODEL_3D = '3d_model', '3D Model'
        CODE = 'code', 'Code / Shader'
        AUDIO = 'audio', 'Audio / SFX'
        IMAGE = 'image', 'Texture / Image'

    class Status(models.TextChoices):
        DRAFT = 'draft', 'Draft'
        IN_REVIEW = 'in_review', 'In Review'
        CHANGES_REQUESTED = 'changes_requested', 'Changes Requested'
        APPROVED = 'approved', 'Approved'

    class HealthStatus(models.TextChoices):
        HEALTHY = 'healthy', 'Healthy'
        WARNING = 'warning', 'Warning'

    id = models.CharField(max_length=40, primary_key=True, default=gen_asset_id, editable=False)
    project = models.ForeignKey(Project, on_delete=models.CASCADE, related_name='assets')
    name = models.CharField(max_length=255)
    display_name = models.CharField(max_length=255)
    display_name_en = models.CharField(max_length=255, blank=True, default='')
    file_type = models.CharField(max_length=20, choices=FileType.choices, default=FileType.IMAGE)
    extension = models.CharField(max_length=20, default='.asset')
    file_size_kb = models.PositiveIntegerField(default=0)
    current_version = models.CharField(max_length=30, default='v1.0')
    status = models.CharField(max_length=25, choices=Status.choices, default=Status.DRAFT)
    tags = models.JSONField(default=list, blank=True)
    ai_suggested_tags = models.JSONField(default=list, blank=True)
    uploaded_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        related_name='uploaded_assets',
    )
    locked_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='locked_assets',
    )
    description = models.TextField(blank=True, default='')
    description_en = models.TextField(blank=True, default='')
    health_status = models.CharField(max_length=15, choices=HealthStatus.choices, default=HealthStatus.HEALTHY)
    preview_snippet = models.TextField(blank=True, default='')
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['-created_at']

    def __str__(self):
        return f"{self.name} ({self.current_version})"


class AssetVersion(models.Model):
    class UploadStatus(models.TextChoices):
        PENDING = 'pending', 'Pending Upload'
        READY = 'ready', 'Ready'

    id = models.CharField(max_length=40, primary_key=True, default=gen_version_id, editable=False)
    asset = models.ForeignKey(Asset, on_delete=models.CASCADE, related_name='versions')
    version_number = models.CharField(max_length=30)
    file_size_kb = models.PositiveIntegerField(default=0)
    file_size_bytes = models.BigIntegerField(default=0)
    sha256_hash = models.CharField(max_length=64, blank=True, default='', db_index=True)
    storage_key = models.CharField(max_length=512, blank=True, default='')
    upload_status = models.CharField(
        max_length=15,
        choices=UploadStatus.choices,
        default=UploadStatus.READY,
    )
    uploaded_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        related_name='asset_versions',
    )
    upload_date = models.DateTimeField(auto_now_add=True)
    notes = models.TextField(blank=True, default='')
    notes_en = models.TextField(blank=True, default='')
    is_current = models.BooleanField(default=True)

    class Meta:
        ordering = ['-upload_date']

    def __str__(self):
        return f"{self.asset.name} @ {self.version_number}"


class AssetDependency(models.Model):
    class DependencyType(models.TextChoices):
        USES_TEXTURE = 'uses_texture', 'Uses Texture'
        IMPORTS_SCRIPT = 'imports_script', 'Imports Script'
        TRIGGERS_AUDIO = 'triggers_audio', 'Triggers Audio'
        REFERENCES_MODEL = 'references_model', 'References Model'

    id = models.CharField(max_length=40, primary_key=True, default=gen_dependency_id, editable=False)
    project = models.ForeignKey(Project, on_delete=models.CASCADE, related_name='dependencies')
    source_asset = models.ForeignKey(Asset, on_delete=models.CASCADE, related_name='outgoing_dependencies')
    target_asset = models.ForeignKey(Asset, on_delete=models.CASCADE, related_name='incoming_dependencies')
    type = models.CharField(max_length=30, choices=DependencyType.choices)
    description = models.TextField(blank=True, default='')
    description_en = models.TextField(blank=True, default='')
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        unique_together = ('source_asset', 'target_asset', 'type')
        ordering = ['-created_at']

    def __str__(self):
        return f"{self.source_asset.name} -> {self.target_asset.name} ({self.type})"
