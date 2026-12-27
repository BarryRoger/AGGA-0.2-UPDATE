import os
from pathlib import Path
import boto3
from botocore.exceptions import ClientError
from django.conf import settings
from django.core.signing import BadSignature, SignatureExpired, TimestampSigner

LOCAL_DOWNLOAD_SALT = 'agga-local-asset-download'


class StorageService:
    """
    Unified storage abstraction for AGGA digital assets.
    - STORAGE_BACKEND=s3    -> Cloudflare R2 / MinIO / Supabase Storage S3 via boto3 Presigned URLs
    - STORAGE_BACKEND=local -> Local media directory with signed time-limited download URLs
    """

    def __init__(self):
        self.backend = getattr(settings, 'STORAGE_BACKEND', 'local').lower()
        self.bucket = getattr(settings, 'AWS_STORAGE_BUCKET_NAME', 'agga-assets')
        self._s3_client = None

    @property
    def is_s3(self) -> bool:
        return self.backend == 's3'

    def _get_s3_client(self):
        if self._s3_client is None:
            kwargs = {
                'aws_access_key_id': settings.AWS_ACCESS_KEY_ID,
                'aws_secret_access_key': settings.AWS_SECRET_ACCESS_KEY,
                'region_name': settings.AWS_S3_REGION_NAME or 'auto',
            }
            if settings.AWS_S3_ENDPOINT_URL:
                kwargs['endpoint_url'] = settings.AWS_S3_ENDPOINT_URL
            self._s3_client = boto3.client('s3', **kwargs)
        return self._s3_client

    def _local_path(self, storage_key: str) -> Path:
        root = Path(settings.MEDIA_ROOT) / 'assets'
        target = (root / storage_key).resolve()
        if not str(target).startswith(str(root.resolve())):
            raise ValueError('Invalid storage key path traversal attempt.')
        return target

    def generate_upload_target(self, project_id: str, version_id: str, storage_key: str, content_type: str = 'application/octet-stream') -> dict:
        if self.is_s3:
            client = self._get_s3_client()
            url = client.generate_presigned_url(
                ClientMethod='put_object',
                Params={
                    'Bucket': self.bucket,
                    'Key': storage_key,
                    'ContentType': content_type,
                },
                ExpiresIn=300,
            )
            return {'mode': 's3', 'method': 'PUT', 'url': url, 'expiresInSeconds': 300}

        return {
            'mode': 'local',
            'method': 'PUT',
            'url': f'/api/v1/projects/{project_id}/assets/local-upload/{version_id}/',
            'expiresInSeconds': 300,
        }

    def save_local_file(self, storage_key: str, data: bytes) -> int:
        path = self._local_path(storage_key)
        path.parent.mkdir(parents=True, exist_ok=True)
        path.write_bytes(data)
        return len(data)

    def verify_object(self, storage_key: str) -> tuple[bool, int]:
        if not storage_key:
            return False, 0
        if self.is_s3:
            try:
                resp = self._get_s3_client().head_object(Bucket=self.bucket, Key=storage_key)
                return True, int(resp.get('ContentLength', 0))
            except ClientError:
                return False, 0

        path = self._local_path(storage_key)
        if not path.exists():
            return False, 0
        return True, path.stat().st_size

    def generate_download_url(self, project_id: str, storage_key: str, filename: str) -> str:
        if self.is_s3:
            return self._get_s3_client().generate_presigned_url(
                ClientMethod='get_object',
                Params={
                    'Bucket': self.bucket,
                    'Key': storage_key,
                    'ResponseContentDisposition': f'inline; filename="{filename}"',
                },
                ExpiresIn=600,
            )

        signer = TimestampSigner(salt=LOCAL_DOWNLOAD_SALT)
        token = signer.sign(f"{project_id}|{storage_key}|{filename}")
        return f'/api/v1/projects/{project_id}/assets/local-download/?token={token}'

    def resolve_local_download_token(self, token: str, expected_project_id: str) -> tuple[Path, str] | None:
        signer = TimestampSigner(salt=LOCAL_DOWNLOAD_SALT)
        try:
            raw = signer.unsign(token, max_age=600)
            proj_id, storage_key, filename = raw.split('|', 2)
            if proj_id != expected_project_id:
                return None
            path = self._local_path(storage_key)
            if not path.exists():
                return None
            return path, filename
        except (BadSignature, SignatureExpired, ValueError):
            return None

    def delete_object(self, storage_key: str) -> None:
        if not storage_key:
            return
        if self.is_s3:
            try:
                self._get_s3_client().delete_object(Bucket=self.bucket, Key=storage_key)
            except ClientError:
                pass
            return

        path = self._local_path(storage_key)
        if path.exists():
            try:
                os.remove(path)
            except OSError:
                pass


storage_service = StorageService()
