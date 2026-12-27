from django.urls import path
from apps.ai_assistant.views import ReleaseNoteListCreateView, SuggestTagsView

urlpatterns = [
    path('release-notes/', ReleaseNoteListCreateView.as_view(), name='ai-release-notes'),
    path('suggest-tags/', SuggestTagsView.as_view(), name='ai-suggest-tags'),
]
