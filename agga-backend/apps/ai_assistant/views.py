import os
import re
from datetime import date
from rest_framework import serializers, status
from rest_framework.response import Response
from rest_framework.views import APIView

from apps.ai_assistant.models import ReleaseNoteSummary
from apps.assets.models import Asset
from apps.common import localized
from apps.projects.permissions import IsActiveProjectMember, IsProjectManager
from apps.tasks.models import Task


class ReleaseNoteSummarySerializer(serializers.ModelSerializer):
    projectId = serializers.CharField(source='project_id')
    period = serializers.SerializerMethodField()
    title = serializers.SerializerMethodField()
    generatedAt = serializers.DateField(source='generated_at', format='%Y-%m-%d')

    class Meta:
        model = ReleaseNoteSummary
        fields = ['id', 'projectId', 'period', 'title', 'highlights', 'tips', 'generatedAt']

    def get_period(self, obj: ReleaseNoteSummary):
        return localized(obj.period_ar, obj.period_en)

    def get_title(self, obj: ReleaseNoteSummary):
        return localized(obj.title_ar, obj.title_en)


class ReleaseNoteListCreateView(APIView):
    def get_permissions(self):
        if self.request.method == 'GET':
            return [IsActiveProjectMember()]
        return [IsProjectManager()]

    def get(self, request, project_id: str):
        notes = ReleaseNoteSummary.objects.filter(project=request.agga_project)
        return Response(ReleaseNoteSummarySerializer(notes, many=True).data)

    def post(self, request, project_id: str):
        project = request.agga_project
        assets = list(Asset.objects.filter(project=project))
        tasks = list(Task.objects.filter(project=project))

        approved_count = sum(1 for a in assets if a.status == Asset.Status.APPROVED)
        pending_review_count = sum(1 for a in assets if a.status == Asset.Status.IN_REVIEW)
        completed_count = sum(1 for t in tasks if t.status == Task.Status.COMPLETED)
        overdue_count = sum(1 for t in tasks if t.is_overdue)
        today_str = date.today().isoformat()

        highlights = [
            {
                'ar': f'إجمالي الأصول المعتمدة نهائياً: {approved_count} من أصل {len(assets)} أصول رقمية.',
                'en': f'Approved digital assets: {approved_count} out of {len(assets)} total files.',
            },
            {
                'ar': f'المهام المكتملة حتى الآن: {completed_count} من أصل {len(tasks)} مهام في لوحة العمل.',
                'en': f'Completed tasks: {completed_count} out of {len(tasks)} tracked board tasks.',
            },
        ]
        if pending_review_count > 0:
            highlights.append({
                'ar': f'يوجد {pending_review_count} أصل رقمي بانتظار المراجعة والاعتماد.',
                'en': f'{pending_review_count} digital asset(s) currently awaiting review and approval.',
            })

        tips = [
            {
                'ar': f'يوجد {overdue_count} مهمة متأخرة؛ يُنصح بمراجعتها وإعادة توزيع الأولويات قبل نهاية المرحلة.',
                'en': f'There are {overdue_count} overdue task(s); prioritize resolving them before phase close.',
            }
            if overdue_count > 0
            else {
                'ar': 'لا توجد مهام متأخرة حالياً؛ استمر في مراجعة الأصول قيد الانتظار للحفاظ على وتيرة الإنجاز.',
                'en': 'No overdue tasks detected; keep approving pending reviews to maintain velocity.',
            }
        ]

        note = ReleaseNoteSummary.objects.create(
            project=project,
            period_ar=f'ملخص محدث — {today_str}',
            period_en=f'Updated Summary — {today_str}',
            title_ar=f'تقرير تحديثات المشروع المقترح — {project.name}',
            title_en=f'AI-Drafted Release Summary — {project.name_en or project.name}',
            highlights=highlights,
            tips=tips,
        )
        return Response(ReleaseNoteSummarySerializer(note).data, status=status.HTTP_201_CREATED)


class SuggestTagsView(APIView):
    permission_classes = [IsActiveProjectMember]

    def post(self, request, project_id: str):
        filename = str(request.data.get('name') or '')
        file_type = str(request.data.get('fileType') or 'image')
        base = os.path.splitext(filename)[0].lower()
        tokens = [tok for tok in re.split(r'[_\-\s.]+', base) if len(tok) >= 3][:4]
        type_defaults = {
            '3d_model': ['3d-mesh', 'pbr'],
            'code': ['script', 'gameplay'],
            'audio': ['sfx', 'audio'],
            'image': ['texture', 'ui'],
        }.get(file_type, ['asset'])
        tags = list(dict.fromkeys([*type_defaults, *tokens]))[:6]
        return Response({'suggestedTags': tags})
