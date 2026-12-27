from rest_framework import serializers
from apps.assets.models import Asset, AssetDependency, AssetVersion
from apps.common import localized


class AssetSerializer(serializers.ModelSerializer):
    projectId = serializers.CharField(source='project_id')
    displayName = serializers.SerializerMethodField()
    fileType = serializers.CharField(source='file_type')
    fileSizeKb = serializers.IntegerField(source='file_size_kb')
    currentVersion = serializers.CharField(source='current_version')
    aiSuggestedTags = serializers.JSONField(source='ai_suggested_tags')
    uploadedBy = serializers.SerializerMethodField()
    lockedByUserId = serializers.SerializerMethodField()
    createdAt = serializers.SerializerMethodField()
    description = serializers.SerializerMethodField()
    healthStatus = serializers.CharField(source='health_status')
    previewSnippet = serializers.SerializerMethodField()

    class Meta:
        model = Asset
        fields = [
            'id',
            'projectId',
            'name',
            'displayName',
            'fileType',
            'extension',
            'fileSizeKb',
            'currentVersion',
            'status',
            'tags',
            'aiSuggestedTags',
            'uploadedBy',
            'lockedByUserId',
            'createdAt',
            'description',
            'healthStatus',
            'previewSnippet',
        ]

    def get_displayName(self, obj: Asset):
        return localized(obj.display_name, obj.display_name_en)

    def get_uploadedBy(self, obj: Asset):
        return obj.uploaded_by_id or ''

    def get_lockedByUserId(self, obj: Asset):
        return obj.locked_by_id or None

    def get_createdAt(self, obj: Asset):
        return obj.created_at.strftime('%Y-%m-%d') if obj.created_at else ''

    def get_description(self, obj: Asset):
        return localized(obj.description, obj.description_en)

    def get_previewSnippet(self, obj: Asset):
        return obj.preview_snippet or None


class AssetVersionSerializer(serializers.ModelSerializer):
    assetId = serializers.CharField(source='asset_id')
    versionNumber = serializers.CharField(source='version_number')
    fileSizeKb = serializers.IntegerField(source='file_size_kb')
    uploadedBy = serializers.SerializerMethodField()
    uploadDate = serializers.SerializerMethodField()
    notes = serializers.SerializerMethodField()
    isCurrent = serializers.BooleanField(source='is_current')
    sha256Hash = serializers.CharField(source='sha256_hash')
    uploadStatus = serializers.CharField(source='upload_status')

    class Meta:
        model = AssetVersion
        fields = [
            'id',
            'assetId',
            'versionNumber',
            'fileSizeKb',
            'uploadedBy',
            'uploadDate',
            'notes',
            'isCurrent',
            'sha256Hash',
            'uploadStatus',
        ]

    def get_uploadedBy(self, obj: AssetVersion):
        return obj.uploaded_by_id or ''

    def get_uploadDate(self, obj: AssetVersion):
        return obj.upload_date.strftime('%Y-%m-%d %H:%M') if obj.upload_date else ''

    def get_notes(self, obj: AssetVersion):
        return localized(obj.notes, obj.notes_en)


class AssetDependencySerializer(serializers.ModelSerializer):
    projectId = serializers.CharField(source='project_id')
    sourceAssetId = serializers.CharField(source='source_asset_id')
    targetAssetId = serializers.CharField(source='target_asset_id')
    description = serializers.SerializerMethodField()

    class Meta:
        model = AssetDependency
        fields = ['id', 'projectId', 'sourceAssetId', 'targetAssetId', 'type', 'description']

    def get_description(self, obj: AssetDependency):
        return localized(obj.description, obj.description_en)
