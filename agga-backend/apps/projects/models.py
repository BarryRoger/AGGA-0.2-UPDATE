import uuid
from django.conf import settings
from django.db import models


def _gen_id(prefix: str) -> str:
    return f"{prefix}-{uuid.uuid4().hex[:8]}"


def gen_project_id():
    return _gen_id('proj')


def gen_team_id():
    return _gen_id('team')


def gen_member_id():
    return _gen_id('tm')


def gen_phase_id():
    return _gen_id('ph')


def gen_invite_code():
    return f"AGGA-{uuid.uuid4().hex[:4].upper()}-2026"


class Project(models.Model):
    class Status(models.TextChoices):
        ACTIVE = 'active', 'Active'
        COMPLETED = 'completed', 'Completed'
        SUSPENDED = 'suspended', 'Suspended'
        UNDER_REVIEW = 'under_review', 'Under Review'

    class IconKey(models.TextChoices):
        GAMEPAD = 'gamepad', 'Gamepad'
        LAYERS = 'layers', 'Layers'
        SPARKLES = 'sparkles', 'Sparkles'
        BOX = 'box', 'Box'

    id = models.CharField(max_length=40, primary_key=True, default=gen_project_id, editable=False)
    name = models.CharField(max_length=150)
    name_en = models.CharField(max_length=150, blank=True, default='')
    description = models.TextField(blank=True, default='')
    description_en = models.TextField(blank=True, default='')
    icon_key = models.CharField(max_length=20, choices=IconKey.choices, default=IconKey.GAMEPAD)
    accent_color = models.CharField(max_length=20, default='#1d4ed8')
    manager = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='managed_projects',
    )
    status = models.CharField(max_length=20, choices=Status.choices, default=Status.ACTIVE)
    start_date = models.DateField()
    end_date = models.DateField()
    progress = models.PositiveSmallIntegerField(default=0)
    suspension_reason = models.TextField(blank=True, default='')
    suspension_reason_en = models.TextField(blank=True, default='')
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['-created_at']

    def __str__(self):
        return self.name


class Team(models.Model):
    id = models.CharField(max_length=40, primary_key=True, default=gen_team_id, editable=False)
    project = models.OneToOneField(Project, on_delete=models.CASCADE, related_name='team')
    name = models.CharField(max_length=150)
    name_en = models.CharField(max_length=150, blank=True, default='')
    description = models.TextField(blank=True, default='')
    description_en = models.TextField(blank=True, default='')
    invite_code = models.CharField(max_length=40, unique=True, default=gen_invite_code)
    invite_active = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.name} ({self.invite_code})"


class TeamMember(models.Model):
    class ProjectRole(models.TextChoices):
        PROJECT_MANAGER = 'project_manager', 'Project Manager'
        PROJECT_MEMBER = 'project_member', 'Project Member'

    id = models.CharField(max_length=40, primary_key=True, default=gen_member_id, editable=False)
    team = models.ForeignKey(Team, on_delete=models.CASCADE, related_name='members')
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='team_memberships',
    )
    project_role = models.CharField(
        max_length=20,
        choices=ProjectRole.choices,
        default=ProjectRole.PROJECT_MEMBER,
    )
    role_in_team = models.CharField(max_length=120, blank=True, default='عضو مشروع')
    role_in_team_en = models.CharField(max_length=120, blank=True, default='Project Member')

    # Granular RBAC permissions
    can_upload_assets = models.BooleanField(default=True)
    can_create_versions = models.BooleanField(default=True)
    can_edit_task_status = models.BooleanField(default=True)
    can_comment = models.BooleanField(default=True)
    can_view_progress = models.BooleanField(default=True)
    can_delete_assets = models.BooleanField(default=False)

    joined_at = models.DateField(auto_now_add=True)

    class Meta:
        unique_together = ('team', 'user')
        ordering = ['joined_at']

    def __str__(self):
        return f"{self.user.email} in {self.team.name} ({self.project_role})"


class ProjectPhase(models.Model):
    class Status(models.TextChoices):
        COMPLETED = 'completed', 'Completed'
        IN_PROGRESS = 'in_progress', 'In Progress'
        UPCOMING = 'upcoming', 'Upcoming'

    id = models.CharField(max_length=40, primary_key=True, default=gen_phase_id, editable=False)
    project = models.ForeignKey(Project, on_delete=models.CASCADE, related_name='phases')
    name = models.CharField(max_length=150)
    name_en = models.CharField(max_length=150, blank=True, default='')
    start_date = models.DateField()
    end_date = models.DateField()
    status = models.CharField(max_length=20, choices=Status.choices, default=Status.UPCOMING)
    progress = models.PositiveSmallIntegerField(default=0)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['start_date', 'created_at']

    def __str__(self):
        return f"{self.project.name} — {self.name}"
