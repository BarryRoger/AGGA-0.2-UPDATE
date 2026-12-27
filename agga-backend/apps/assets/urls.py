from django.urls import path
from apps.assets.views import (
    AssetConfirmUploadView,
    AssetDetailView,
    AssetDownloadUrlView,
    AssetListCreateView,
    AssetLockToggleView,
    AssetPresignUploadView,
    AssetVersionCreateView,
    AssetVersionRestoreView,
    DependencyDetailView,
    DependencyListCreateView,
    LocalDownloadView,
    LocalUploadView,
)

urlpatterns = [
    path('', AssetListCreateView.as_view(), name='asset-list-create'),
    path('presign/', AssetPresignUploadView.as_view(), name='asset-presign'),
    path('confirm/', AssetConfirmUploadView.as_view(), name='asset-confirm'),
    path('local-upload/<str:version_id>/', LocalUploadView.as_view(), name='asset-local-upload'),
    path('local-download/', LocalDownloadView.as_view(), name='asset-local-download'),
    path('dependencies/', DependencyListCreateView.as_view(), name='dependency-list-create'),
    path('dependencies/<str:dep_id>/', DependencyDetailView.as_view(), name='dependency-detail'),
    path('<str:asset_id>/', AssetDetailView.as_view(), name='asset-detail'),
    path('<str:asset_id>/versions/', AssetVersionCreateView.as_view(), name='asset-version-create'),
    path('<str:asset_id>/versions/<str:version_id>/restore/', AssetVersionRestoreView.as_view(), name='asset-version-restore'),
    path('<str:asset_id>/lock/', AssetLockToggleView.as_view(), name='asset-lock-toggle'),
    path('<str:asset_id>/download-url/', AssetDownloadUrlView.as_view(), name='asset-download-url'),
]
