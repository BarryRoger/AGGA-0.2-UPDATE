import uuid
from django.db import models
from apps.projects.models import Project


def gen_release_id():
    return f"rel-{uuid.uuid4().hex[:8]}"


class ReleaseNoteSummary(models.Model):
    id = models.CharField(max_length=40, primary_key=True, default=gen_release_id, editable=False)
    project = models.ForeignKey(Project, on_delete=models.CASCADE, related_name='release_notes')
    period_ar = models.CharField(max_length=150)
    period_en = models.CharField(max_length=150)
    title_ar = models.CharField(max_length=255)
    title_en = models.CharField(max_length=255)
    highlights = models.JSONField(default=list)
    tips = models.JSONField(default=list)
    generated_at = models.DateField(auto_now_add=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-created_at']
