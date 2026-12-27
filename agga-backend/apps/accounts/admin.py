from django.contrib import admin
from apps.accounts.models import PlatformRoleDefinition, User


@admin.register(User)
class UserAdmin(admin.ModelAdmin):
    list_display = ('id', 'email', 'full_name', 'platform_role', 'status', 'created_at')
    list_filter = ('platform_role', 'status')
    search_fields = ('email', 'full_name')


@admin.register(PlatformRoleDefinition)
class PlatformRoleDefinitionAdmin(admin.ModelAdmin):
    list_display = ('id', 'code', 'name_en')
