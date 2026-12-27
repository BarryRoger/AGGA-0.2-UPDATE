from django.db import transaction
from rest_framework import status
from rest_framework.response import Response
from rest_framework.views import APIView

from apps.assets.models import Asset
from apps.collaboration.models import ActivityLog, AssetReview, Comment
from apps.collaboration.serializers import (
    ActivityLogSerializer,
    AssetReviewSerializer,
    CommentSerializer,
)
from apps.common import extract_text
from apps.projects.models import TeamMember
from apps.projects.permissions import (
    IsActiveProjectMember,
    IsProjectManager,
    has_project_permission,
)
from apps.tasks.models import Task


class CollaborationOverviewView(APIView):
    permission_classes = [IsActiveProjectMember]

    def get(self, request, project_id: str):
        project = request.agga_project
        return Response({
            'reviews': AssetReviewSerializer(AssetReview.objects.filter(project=project), many=True).data,
            'comments': CommentSerializer(Comment.objects.filter(project=project), many=True).data,
            'activities': ActivityLogSerializer(ActivityLog.objects.filter(project=project)[:100], many=True).data,
        })


class ReviewListCreateView(APIView):
    def get_permissions(self):
        if self.request.method == 'GET':
            return [IsActiveProjectMember()]
        return [has_project_permission('can_upload_assets')()]

    def get(self, request, project_id: str):
        reviews = AssetReview.objects.filter(project=request.agga_project)
        return Response(AssetReviewSerializer(reviews, many=True).data)

    @transaction.atomic
    def post(self, request, project_id: str):
        asset_id = request.data.get('assetId')
        asset = Asset.objects.filter(pk=asset_id, project=request.agga_project).first()
        if not asset:
            return Response({'detail': 'Asset not found.'}, status=status.HTTP_404_NOT_FOUND)

        notes = extract_text(request.data.get('notes')) or 'تم إرسال الأصل للمراجعة والاعتماد.'
        review = AssetReview.objects.create(
            project=request.agga_project,
            asset=asset,
            submitted_by=request.user,
            reviewer=request.agga_project.manager,
            version_number=asset.current_version,
            status=AssetReview.Status.PENDING,
            comments=notes,
            comments_en=notes,
        )
        asset.status = Asset.Status.IN_REVIEW
        asset.save(update_fields=['status', 'updated_at'])

        ActivityLog.objects.create(
            project=request.agga_project,
            actor=request.user,
            action_type='asset_uploaded',
            description_ar=f'أرسل الأصل {asset.name} ({asset.current_version}) للمراجعة والاعتماد.',
            description_en=f'Submitted {asset.name} ({asset.current_version}) for review and approval.',
        )
        return Response(AssetReviewSerializer(review).data, status=status.HTTP_201_CREATED)


class ReviewDecisionView(APIView):
    permission_classes = [IsProjectManager]

    @transaction.atomic
    def patch(self, request, project_id: str, review_id: str):
        review = (
            AssetReview.objects.select_related('asset')
            .filter(pk=review_id, project=request.agga_project)
            .first()
        )
        if not review:
            return Response({'detail': 'Review not found.'}, status=status.HTTP_404_NOT_FOUND)

        decision = request.data.get('status') or request.data.get('decision')
        if decision not in dict(AssetReview.Status.choices):
            return Response({'detail': 'Invalid review decision.'}, status=status.HTTP_400_BAD_REQUEST)

        comment_text = extract_text(request.data.get('comments'))
        review.status = decision
        review.reviewer = request.user
        if comment_text:
            review.comments = comment_text
            review.comments_en = comment_text
        review.save()

        asset = review.asset
        if decision == AssetReview.Status.APPROVED:
            asset.status = Asset.Status.APPROVED
            asset.health_status = Asset.HealthStatus.HEALTHY
        elif decision == AssetReview.Status.CHANGES_REQUESTED:
            asset.status = Asset.Status.CHANGES_REQUESTED
            asset.health_status = Asset.HealthStatus.WARNING
        else:
            asset.status = Asset.Status.IN_REVIEW
        asset.save(update_fields=['status', 'health_status', 'updated_at'])

        ActivityLog.objects.create(
            project=request.agga_project,
            actor=request.user,
            action_type='review_approved' if decision == AssetReview.Status.APPROVED else 'review_requested',
            description_ar=(
                f'اعتمد الأصل {asset.name} ({review.version_number}) نهائياً.'
                if decision == AssetReview.Status.APPROVED
                else f'طلب تعديلات على الأصل {asset.name} ({review.version_number}).'
            ),
            description_en=(
                f'Approved {asset.name} ({review.version_number}) for production.'
                if decision == AssetReview.Status.APPROVED
                else f'Requested revisions on {asset.name} ({review.version_number}).'
            ),
        )
        return Response(AssetReviewSerializer(review).data)


class CommentListCreateView(APIView):
    def get_permissions(self):
        if self.request.method == 'GET':
            return [IsActiveProjectMember()]
        return [has_project_permission('can_comment')()]

    def get(self, request, project_id: str):
        comments = Comment.objects.filter(project=request.agga_project)
        return Response(CommentSerializer(comments, many=True).data)

    def post(self, request, project_id: str):
        topic = extract_text(request.data.get('topic'))
        content = extract_text(request.data.get('content'))
        if not topic or not content:
            return Response({'detail': 'Topic and content are required.'}, status=status.HTTP_400_BAD_REQUEST)

        task_id = request.data.get('taskId')
        asset_id = request.data.get('assetId')
        task = Task.objects.filter(pk=task_id, project=request.agga_project).first() if task_id else None
        asset = Asset.objects.filter(pk=asset_id, project=request.agga_project).first() if asset_id else None

        comment = Comment.objects.create(
            project=request.agga_project,
            task=task,
            asset=asset,
            author=request.user,
            topic=topic,
            topic_en=topic,
            content=content,
            content_en=content,
        )
        return Response(CommentSerializer(comment).data, status=status.HTTP_201_CREATED)


class CommentDetailView(APIView):
    permission_classes = [IsActiveProjectMember]

    def delete(self, request, project_id: str, comment_id: str):
        comment = Comment.objects.filter(pk=comment_id, project=request.agga_project).first()
        if not comment:
            return Response({'detail': 'Comment not found.'}, status=status.HTTP_404_NOT_FOUND)
        is_pm = request.agga_membership.project_role == TeamMember.ProjectRole.PROJECT_MANAGER
        if comment.author_id != request.user.id and not is_pm:
            return Response({'detail': 'You can only delete your own comments.'}, status=status.HTTP_403_FORBIDDEN)
        comment.delete()
        return Response(status=status.HTTP_204_NO_CONTENT)


class ActivityLogListView(APIView):
    permission_classes = [IsActiveProjectMember]

    def get(self, request, project_id: str):
        logs = ActivityLog.objects.filter(project=request.agga_project)[:100]
        return Response(ActivityLogSerializer(logs, many=True).data)
