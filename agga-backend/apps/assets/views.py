import mimetypes
import os
import re
from django.conf import settings
from django.db import transaction
from django.http import FileResponse, Http404
from rest_framework import status
from rest_framework.parsers import BaseParser
from rest_framework.permissions import AllowAny
from rest_framework.response import Response
from rest_framework.views import APIView

from apps.assets.models import Asset, AssetDependency, AssetVersion
from apps.assets.serializers import (
    AssetDependencySerializer,
    AssetSerializer,
    AssetVersionSerializer,
)
from apps.assets.storage import storage_service
from apps.collaboration.models import ActivityLog
from apps.common import extract_text
from apps.projects.models import TeamMember
from apps.projects.permissions import IsActiveProjectMember, has_project_permission


class RawBinaryParser(BaseParser):
    media_type = '*/*'

    def parse(self, stream, media_type=None, parser_context=None):
        return stream.read()


def _detect_extension(filename: str) -> str:
    match = re.search(r'\.[a-zA-Z0-9]+$', filename or '')
    return match.group(0).lower() if match else '.asset'


def _suggest_tags(filename: str, file_type: str) -> list[str]:
    base = os.path.splitext(filename)[0].lower()
    tokens = [tok for tok in re.split(r'[_\-\s.]+', base) if len(tok) >= 3][:4]
    type_tag = {
        '3d_model': '3d-mesh',
        'code': 'script',
        'audio': 'sfx',
        'image': 'texture',
    }.get(file_type, 'asset')
    return list(dict.fromkeys([type_tag, *tokens]))


class AssetListCreateView(APIView):
    def get_permissions(self):
        if self.request.method == 'GET':
            return [IsActiveProjectMember()]
        return [has_project_permission('can_upload_assets')()]

    def get(self, request, project_id: str):
        assets = Asset.objects.filter(project=request.agga_project)
        file_type = request.query_params.get('fileType')
        asset_status = request.query_params.get('status')
        if file_type:
            assets = assets.filter(file_type=file_type)
        if asset_status:
            assets = assets.filter(status=asset_status)

        versions = AssetVersion.objects.filter(
            asset__project=request.agga_project,
            upload_status=AssetVersion.UploadStatus.READY,
        )
        dependencies = AssetDependency.objects.filter(project=request.agga_project)

        return Response({
            'assets': AssetSerializer(assets, many=True).data,
            'versions': AssetVersionSerializer(versions, many=True).data,
            'dependencies': AssetDependencySerializer(dependencies, many=True).data,
        })

    @transaction.atomic
    def post(self, request, project_id: str):
        """Quick metadata asset creation (used when no binary file is attached yet)."""
        name = str(request.data.get('name') or '').strip()
        if not name:
            return Response({'detail': 'Asset file name is required.'}, status=status.HTTP_400_BAD_REQUEST)

        display_name = extract_text(request.data.get('displayName')) or name
        file_type = request.data.get('fileType') or Asset.FileType.IMAGE
        extension = _detect_extension(name)
        tags = request.data.get('tags') or ['asset']
        description = extract_text(request.data.get('description')) or 'أصل رقمي جديد مرفوع في المشروع.'
        notes = extract_text(request.data.get('notes')) or 'الإصدار الأولي للأصل الرقمي.'
        size_kb = max(1, int(request.data.get('fileSizeKb') or 512))

        preview_snippet = ''
        if file_type == Asset.FileType.CODE:
            preview_snippet = f'// {name}\nexport function initGameAsset() {{\n  return {{ ready: true, version: "v1.0" }};\n}}'

        asset = Asset.objects.create(
            project=request.agga_project,
            name=name,
            display_name=display_name,
            display_name_en=display_name,
            file_type=file_type,
            extension=extension,
            file_size_kb=size_kb,
            current_version='v1.0',
            status=Asset.Status.DRAFT,
            tags=tags,
            ai_suggested_tags=_suggest_tags(name, file_type),
            uploaded_by=request.user,
            description=description,
            description_en=description,
            health_status=Asset.HealthStatus.HEALTHY,
            preview_snippet=preview_snippet,
        )
        version = AssetVersion.objects.create(
            asset=asset,
            version_number='v1.0',
            file_size_kb=size_kb,
            file_size_bytes=size_kb * 1024,
            upload_status=AssetVersion.UploadStatus.READY,
            uploaded_by=request.user,
            notes=notes,
            notes_en=notes,
            is_current=True,
        )
        ActivityLog.objects.create(
            project=request.agga_project,
            actor=request.user,
            action_type='asset_uploaded',
            description_ar=f'رفع الأصل الرقمي الجديد {name} (v1.0).',
            description_en=f'Uploaded new digital asset {name} (v1.0).',
        )
        return Response(
            {
                'asset': AssetSerializer(asset).data,
                'version': AssetVersionSerializer(version).data,
            },
            status=status.HTTP_201_CREATED,
        )


class AssetPresignUploadView(APIView):
    """
    Step 1 of secure direct upload:
    - Validates extension & max upload size
    - Checks SHA-256 deduplication across the project before uploading a single byte
    - Creates a PENDING AssetVersion and returns a Presigned PUT URL (S3/R2 or local)
    """
    permission_classes = [has_project_permission('can_upload_assets')]

    @transaction.atomic
    def post(self, request, project_id: str):
        filename = str(request.data.get('name') or '').strip()
        file_size_bytes = int(request.data.get('fileSizeBytes') or 0)
        file_type = request.data.get('fileType') or Asset.FileType.IMAGE
        sha256_hash = str(request.data.get('sha256Hash') or '').strip().lower()
        allow_duplicate = bool(request.data.get('allowDuplicate', False))
        asset_id = request.data.get('assetId')  # Optional: uploading a new version to existing asset
        version_number = str(request.data.get('versionNumber') or 'v1.0').strip()
        content_type = str(request.data.get('contentType') or 'application/octet-stream')

        if not filename:
            return Response({'detail': 'File name is required.'}, status=status.HTTP_400_BAD_REQUEST)

        ext = _detect_extension(filename)
        if ext not in settings.ASSET_ALLOWED_EXTENSIONS:
            return Response(
                {'detail': f'File extension "{ext}" is not permitted.'},
                status=status.HTTP_400_BAD_REQUEST,
            )

        max_bytes = settings.ASSET_MAX_UPLOAD_MB * 1024 * 1024
        if file_size_bytes <= 0 or file_size_bytes > max_bytes:
            return Response(
                {'detail': f'File size must be between 1 byte and {settings.ASSET_MAX_UPLOAD_MB} MB.'},
                status=status.HTTP_400_BAD_REQUEST,
            )

        # SHA-256 Deduplication check
        if sha256_hash and not allow_duplicate:
            existing_ver = (
                AssetVersion.objects.select_related('asset')
                .filter(
                    asset__project=request.agga_project,
                    sha256_hash=sha256_hash,
                    upload_status=AssetVersion.UploadStatus.READY,
                )
                .first()
            )
            if existing_ver:
                return Response(
                    {
                        'detail': 'A file with the exact same SHA-256 hash already exists in this project.',
                        'code': 'duplicate_asset',
                        'duplicateAsset': AssetSerializer(existing_ver.asset).data,
                        'duplicateVersion': existing_ver.version_number,
                    },
                    status=status.HTTP_409_CONFLICT,
                )

        if asset_id:
            asset = Asset.objects.filter(pk=asset_id, project=request.agga_project).first()
            if not asset:
                return Response({'detail': 'Target asset not found.'}, status=status.HTTP_404_NOT_FOUND)
        else:
            display_name = extract_text(request.data.get('displayName')) or filename
            description = extract_text(request.data.get('description')) or 'أصل رقمي جديد مرفوع في المشروع.'
            tags = request.data.get('tags') or ['asset']
            asset = Asset.objects.create(
                project=request.agga_project,
                name=filename,
                display_name=display_name,
                display_name_en=display_name,
                file_type=file_type,
                extension=ext,
                file_size_kb=max(1, file_size_bytes // 1024),
                current_version=version_number,
                status=Asset.Status.DRAFT,
                tags=tags,
                ai_suggested_tags=_suggest_tags(filename, file_type),
                uploaded_by=request.user,
                description=description,
                description_en=description,
            )

        notes = extract_text(request.data.get('notes')) or f'رفع الإصدار {version_number}.'
        version = AssetVersion.objects.create(
            asset=asset,
            version_number=version_number,
            file_size_kb=max(1, file_size_bytes // 1024),
            file_size_bytes=file_size_bytes,
            sha256_hash=sha256_hash,
            upload_status=AssetVersion.UploadStatus.PENDING,
            uploaded_by=request.user,
            notes=notes,
            notes_en=notes,
            is_current=False,
        )
        storage_key = f"{request.agga_project.id}/{asset.id}/{version.id}/{filename}"
        version.storage_key = storage_key
        version.save(update_fields=['storage_key'])

        upload_target = storage_service.generate_upload_target(
            project_id=request.agga_project.id,
            version_id=version.id,
            storage_key=storage_key,
            content_type=content_type,
        )

        return Response(
            {
                'assetId': asset.id,
                'versionId': version.id,
                'storageKey': storage_key,
                'uploadTarget': upload_target,
            },
            status=status.HTTP_201_CREATED,
        )


class LocalUploadView(APIView):
    """Receives raw binary PUT uploads when STORAGE_BACKEND=local."""
    permission_classes = [has_project_permission('can_upload_assets')]
    parser_classes = [RawBinaryParser]

    def put(self, request, project_id: str, version_id: str):
        version = AssetVersion.objects.filter(
            pk=version_id,
            asset__project=request.agga_project,
            upload_status=AssetVersion.UploadStatus.PENDING,
        ).first()
        if not version:
            return Response({'detail': 'Pending upload version not found.'}, status=status.HTTP_404_NOT_FOUND)

        raw_bytes = request.data if isinstance(request.data, (bytes, bytearray)) else bytes(request.body or b'')
        written = storage_service.save_local_file(version.storage_key, raw_bytes)
        return Response({'uploadedBytes': written}, status=status.HTTP_200_OK)


class AssetConfirmUploadView(APIView):
    """
    Step 2 of secure upload:
    Verifies file exists in storage (S3 head_object or local file), marks version READY,
    updates Asset.current_version, and records ActivityLog.
    """
    permission_classes = [has_project_permission('can_upload_assets')]

    @transaction.atomic
    def post(self, request, project_id: str):
        version_id = request.data.get('versionId')
        version = (
            AssetVersion.objects.select_related('asset')
            .filter(pk=version_id, asset__project=request.agga_project)
            .first()
        )
        if not version:
            return Response({'detail': 'Version not found.'}, status=status.HTTP_404_NOT_FOUND)

        exists, actual_size = storage_service.verify_object(version.storage_key)
        if not exists:
            return Response(
                {'detail': 'Uploaded file was not found in storage.'},
                status=status.HTTP_400_BAD_REQUEST,
            )

        asset = version.asset
        AssetVersion.objects.filter(asset=asset).update(is_current=False)

        version.upload_status = AssetVersion.UploadStatus.READY
        version.file_size_bytes = actual_size
        version.file_size_kb = max(1, actual_size // 1024)
        version.is_current = True
        version.save(update_fields=['upload_status', 'file_size_bytes', 'file_size_kb', 'is_current'])

        asset.current_version = version.version_number
        asset.file_size_kb = version.file_size_kb
        if asset.versions.filter(upload_status=AssetVersion.UploadStatus.READY).count() > 1:
            asset.status = Asset.Status.IN_REVIEW
        asset.save(update_fields=['current_version', 'file_size_kb', 'status', 'updated_at'])

        ActivityLog.objects.create(
            project=request.agga_project,
            actor=request.user,
            action_type='asset_uploaded',
            description_ar=f'رفع الإصدار {version.version_number} من الأصل {asset.name}.',
            description_en=f'Uploaded version {version.version_number} for {asset.name}.',
        )
        return Response({
            'asset': AssetSerializer(asset).data,
            'version': AssetVersionSerializer(version).data,
        })


class AssetDetailView(APIView):
    def get_permissions(self):
        if self.request.method == 'GET':
            return [IsActiveProjectMember()]
        if self.request.method == 'DELETE':
            return [has_project_permission('can_delete_assets')()]
        return [has_project_permission('can_upload_assets')()]

    def get(self, request, project_id: str, asset_id: str):
        asset = Asset.objects.filter(pk=asset_id, project=request.agga_project).first()
        if not asset:
            return Response({'detail': 'Asset not found.'}, status=status.HTTP_404_NOT_FOUND)
        versions = asset.versions.filter(upload_status=AssetVersion.UploadStatus.READY)
        return Response({
            'asset': AssetSerializer(asset).data,
            'versions': AssetVersionSerializer(versions, many=True).data,
        })

    def delete(self, request, project_id: str, asset_id: str):
        asset = Asset.objects.filter(pk=asset_id, project=request.agga_project).first()
        if not asset:
            return Response({'detail': 'Asset not found.'}, status=status.HTTP_404_NOT_FOUND)

        force = str(request.query_params.get('force', 'false')).lower() == 'true'
        incoming_deps = AssetDependency.objects.select_related('source_asset').filter(target_asset=asset)
        if incoming_deps.exists() and not force:
            dependent_assets = [dep.source_asset for dep in incoming_deps]
            return Response(
                {
                    'detail': 'Other assets depend on this asset. Confirm with force=true to delete.',
                    'code': 'dependency_conflict',
                    'dependentAssets': AssetSerializer(dependent_assets, many=True).data,
                },
                status=status.HTTP_409_CONFLICT,
            )

        for ver in asset.versions.all():
            if ver.storage_key:
                storage_service.delete_object(ver.storage_key)

        asset_name = asset.name
        asset.delete()
        ActivityLog.objects.create(
            project=request.agga_project,
            actor=request.user,
            action_type='project_updated',
            description_ar=f'حذف الأصل الرقمي {asset_name} من المشروع.',
            description_en=f'Deleted digital asset {asset_name} from the project.',
        )
        return Response(status=status.HTTP_204_NO_CONTENT)


class AssetVersionCreateView(APIView):
    permission_classes = [has_project_permission('can_create_versions')]

    @transaction.atomic
    def post(self, request, project_id: str, asset_id: str):
        asset = Asset.objects.filter(pk=asset_id, project=request.agga_project).first()
        if not asset:
            return Response({'detail': 'Asset not found.'}, status=status.HTTP_404_NOT_FOUND)

        if asset.locked_by_id and asset.locked_by_id != request.user.id:
            return Response(
                {'detail': 'Asset is currently locked by another team member.'},
                status=status.HTTP_423_LOCKED,
            )

        version_number = str(request.data.get('versionNumber') or '').strip()
        if not version_number:
            return Response({'detail': 'Version number is required.'}, status=status.HTTP_400_BAD_REQUEST)
        notes = extract_text(request.data.get('notes')) or f'رفع الإصدار {version_number}.'

        AssetVersion.objects.filter(asset=asset).update(is_current=False)
        next_size = max(12, int(request.data.get('fileSizeKb') or asset.file_size_kb))
        version = AssetVersion.objects.create(
            asset=asset,
            version_number=version_number,
            file_size_kb=next_size,
            file_size_bytes=next_size * 1024,
            upload_status=AssetVersion.UploadStatus.READY,
            uploaded_by=request.user,
            notes=notes,
            notes_en=notes,
            is_current=True,
        )
        asset.current_version = version_number
        asset.file_size_kb = next_size
        asset.status = Asset.Status.IN_REVIEW
        asset.save(update_fields=['current_version', 'file_size_kb', 'status', 'updated_at'])

        ActivityLog.objects.create(
            project=request.agga_project,
            actor=request.user,
            action_type='asset_uploaded',
            description_ar=f'رفع الإصدار الجديد {version_number} من الأصل {asset.name}.',
            description_en=f'Uploaded version {version_number} for {asset.name}.',
        )
        return Response(
            {
                'asset': AssetSerializer(asset).data,
                'version': AssetVersionSerializer(version).data,
            },
            status=status.HTTP_201_CREATED,
        )


class AssetVersionRestoreView(APIView):
    permission_classes = [has_project_permission('can_create_versions')]

    @transaction.atomic
    def post(self, request, project_id: str, asset_id: str, version_id: str):
        asset = Asset.objects.filter(pk=asset_id, project=request.agga_project).first()
        if not asset:
            return Response({'detail': 'Asset not found.'}, status=status.HTTP_404_NOT_FOUND)
        target_ver = AssetVersion.objects.filter(pk=version_id, asset=asset).first()
        if not target_ver:
            return Response({'detail': 'Version not found.'}, status=status.HTTP_404_NOT_FOUND)

        AssetVersion.objects.filter(asset=asset).update(is_current=False)
        target_ver.is_current = True
        target_ver.save(update_fields=['is_current'])

        asset.current_version = target_ver.version_number
        asset.file_size_kb = target_ver.file_size_kb
        asset.save(update_fields=['current_version', 'file_size_kb', 'updated_at'])

        ActivityLog.objects.create(
            project=request.agga_project,
            actor=request.user,
            action_type='version_restored',
            description_ar=f'استعاد الإصدار {target_ver.version_number} من الأصل {asset.name}.',
            description_en=f'Restored version {target_ver.version_number} of {asset.name}.',
        )
        return Response({
            'asset': AssetSerializer(asset).data,
            'version': AssetVersionSerializer(target_ver).data,
        })


class AssetLockToggleView(APIView):
    permission_classes = [has_project_permission('can_upload_assets')]

    def post(self, request, project_id: str, asset_id: str):
        asset = Asset.objects.filter(pk=asset_id, project=request.agga_project).first()
        if not asset:
            return Response({'detail': 'Asset not found.'}, status=status.HTTP_404_NOT_FOUND)

        membership: TeamMember = request.agga_membership
        is_pm = membership.project_role == TeamMember.ProjectRole.PROJECT_MANAGER

        if asset.locked_by_id:
            if asset.locked_by_id != request.user.id and not is_pm:
                return Response(
                    {'detail': 'Only the lock owner or Project Manager can unlock this asset.'},
                    status=status.HTTP_403_FORBIDDEN,
                )
            asset.locked_by = None
        else:
            asset.locked_by = request.user
        asset.save(update_fields=['locked_by', 'updated_at'])
        return Response(AssetSerializer(asset).data)


class AssetDownloadUrlView(APIView):
    permission_classes = [IsActiveProjectMember]

    def get(self, request, project_id: str, asset_id: str):
        asset = Asset.objects.filter(pk=asset_id, project=request.agga_project).first()
        if not asset:
            return Response({'detail': 'Asset not found.'}, status=status.HTTP_404_NOT_FOUND)

        current_ver = (
            asset.versions.filter(is_current=True, upload_status=AssetVersion.UploadStatus.READY).first()
            or asset.versions.filter(upload_status=AssetVersion.UploadStatus.READY).first()
        )
        if not current_ver or not current_ver.storage_key:
            return Response(
                {'url': None, 'hasBinary': False, 'detail': 'No uploaded binary stored for this asset version.'},
                status=status.HTTP_200_OK,
            )

        url = storage_service.generate_download_url(
            project_id=request.agga_project.id,
            storage_key=current_ver.storage_key,
            filename=asset.name,
        )
        return Response({'url': url, 'hasBinary': True, 'expiresInSeconds': 600})


class LocalDownloadView(APIView):
    """Serves locally stored asset files using a signed time-limited token."""
    permission_classes = [AllowAny]

    def get(self, request, project_id: str):
        token = request.query_params.get('token', '')
        resolved = storage_service.resolve_local_download_token(token, project_id)
        if not resolved:
            raise Http404('Invalid or expired download link.')
        path, filename = resolved
        content_type, _ = mimetypes.guess_type(filename)
        return FileResponse(
            open(path, 'rb'),
            content_type=content_type or 'application/octet-stream',
            filename=filename,
        )


class DependencyListCreateView(APIView):
    def get_permissions(self):
        if self.request.method == 'GET':
            return [IsActiveProjectMember()]
        return [has_project_permission('can_upload_assets')()]

    def get(self, request, project_id: str):
        deps = AssetDependency.objects.filter(project=request.agga_project)
        return Response(AssetDependencySerializer(deps, many=True).data)

    def post(self, request, project_id: str):
        src_id = request.data.get('sourceAssetId')
        tgt_id = request.data.get('targetAssetId')
        dep_type = request.data.get('type') or AssetDependency.DependencyType.REFERENCES_MODEL
        description = extract_text(request.data.get('description'))

        if src_id == tgt_id:
            return Response({'detail': 'An asset cannot depend on itself.'}, status=status.HTTP_400_BAD_REQUEST)

        src = Asset.objects.filter(pk=src_id, project=request.agga_project).first()
        tgt = Asset.objects.filter(pk=tgt_id, project=request.agga_project).first()
        if not src or not tgt:
            return Response({'detail': 'Source or target asset not found.'}, status=status.HTTP_404_NOT_FOUND)

        dep, created = AssetDependency.objects.get_or_create(
            project=request.agga_project,
            source_asset=src,
            target_asset=tgt,
            type=dep_type,
            defaults={'description': description, 'description_en': description},
        )
        if created:
            ActivityLog.objects.create(
                project=request.agga_project,
                actor=request.user,
                action_type='dependency_linked',
                description_ar=f'ربط اعتمادية بين {src.name} و{tgt.name}.',
                description_en=f'Linked dependency from {src.name} to {tgt.name}.',
            )
        return Response(AssetDependencySerializer(dep).data, status=status.HTTP_201_CREATED)


class DependencyDetailView(APIView):
    permission_classes = [has_project_permission('can_upload_assets')]

    def delete(self, request, project_id: str, dep_id: str):
        dep = AssetDependency.objects.filter(pk=dep_id, project=request.agga_project).first()
        if not dep:
            return Response({'detail': 'Dependency not found.'}, status=status.HTTP_404_NOT_FOUND)
        dep.delete()
        return Response(status=status.HTTP_204_NO_CONTENT)
