from django.contrib import admin
from django.urls import include, path
from drf_spectacular.views import SpectacularAPIView, SpectacularRedocView, SpectacularSwaggerView

urlpatterns = [
    path('django-admin/', admin.site.urls),
    # OpenAPI / Swagger Documentation
    path('api/schema/', SpectacularAPIView.as_view(), name='schema'),
    path('api/docs/', SpectacularSwaggerView.as_view(url_name='schema'), name='swagger-ui'),
    path('api/redoc/', SpectacularRedocView.as_view(url_name='schema'), name='redoc'),
    # API v1 Endpoints
    path('api/v1/auth/', include('apps.accounts.urls')),
    path('api/v1/projects/', include('apps.projects.urls')),
    path('api/v1/projects/<str:project_id>/tasks/', include('apps.tasks.urls')),
    path('api/v1/projects/<str:project_id>/assets/', include('apps.assets.urls')),
    path('api/v1/projects/<str:project_id>/collaboration/', include('apps.collaboration.urls')),
    path('api/v1/projects/<str:project_id>/ai/', include('apps.ai_assistant.urls')),
    path('api/v1/admin/', include('apps.admin_panel.urls')),
]
