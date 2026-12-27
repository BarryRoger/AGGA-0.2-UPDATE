from rest_framework import serializers
from apps.accounts.models import PlatformRoleDefinition, User
from apps.common import localized


class UserSerializer(serializers.ModelSerializer):
    fullName = serializers.SerializerMethodField()
    avatarColor = serializers.CharField(source='avatar_color')
    platformRole = serializers.CharField(source='platform_role')
    createdAt = serializers.SerializerMethodField()
    specialty = serializers.SerializerMethodField()

    class Meta:
        model = User
        fields = [
            'id',
            'fullName',
            'email',
            'initials',
            'avatarColor',
            'platformRole',
            'status',
            'createdAt',
            'specialty',
        ]

    def get_fullName(self, obj: User):
        return localized(obj.full_name, obj.full_name_en)

    def get_createdAt(self, obj: User):
        return obj.created_at.strftime('%Y-%m-%d') if obj.created_at else ''

    def get_specialty(self, obj: User):
        return localized(obj.specialty, obj.specialty_en)


class RegisterSerializer(serializers.Serializer):
    fullName = serializers.CharField(max_length=150)
    email = serializers.EmailField()
    password = serializers.CharField(min_length=6, write_only=True)
    specialty = serializers.CharField(max_length=150, required=False, allow_blank=True, default='')

    def validate_email(self, value: str):
        normalized = value.strip().lower()
        if User.objects.filter(email=normalized).exists():
            raise serializers.ValidationError('An account with this email already exists.')
        return normalized

    def create(self, validated_data):
        # Strictly enforce standard 'user' role on public registration
        return User.objects.create_user(
            email=validated_data['email'],
            password=validated_data['password'],
            full_name=validated_data['fullName'].strip(),
            full_name_en=validated_data['fullName'].strip(),
            specialty=validated_data.get('specialty', '').strip(),
            specialty_en=validated_data.get('specialty', '').strip(),
            platform_role=User.PlatformRole.USER,
            status=User.AccountStatus.PENDING_VERIFICATION,
        )


class LoginSerializer(serializers.Serializer):
    email = serializers.EmailField()
    password = serializers.CharField(write_only=True)


class ProfileUpdateSerializer(serializers.Serializer):
    fullName = serializers.CharField(max_length=150, required=False)
    email = serializers.EmailField(required=False)
    specialty = serializers.CharField(max_length=150, required=False, allow_blank=True)

    def validate_email(self, value: str):
        user = self.context['request'].user
        normalized = value.strip().lower()
        if User.objects.filter(email=normalized).exclude(pk=user.pk).exists():
            raise serializers.ValidationError('This email is already in use.')
        return normalized


class VerifyEmailSerializer(serializers.Serializer):
    token = serializers.CharField()


class ForgotPasswordSerializer(serializers.Serializer):
    email = serializers.EmailField()


class ResetPasswordSerializer(serializers.Serializer):
    token = serializers.CharField()
    password = serializers.CharField(min_length=6, write_only=True)


class PlatformRoleDefinitionSerializer(serializers.ModelSerializer):
    name = serializers.SerializerMethodField()
    description = serializers.SerializerMethodField()
    usersCount = serializers.SerializerMethodField()

    class Meta:
        model = PlatformRoleDefinition
        fields = ['id', 'code', 'name', 'description', 'permissions', 'usersCount']

    def get_name(self, obj: PlatformRoleDefinition):
        return localized(obj.name_ar, obj.name_en)

    def get_description(self, obj: PlatformRoleDefinition):
        return localized(obj.description_ar, obj.description_en)

    def get_usersCount(self, obj: PlatformRoleDefinition):
        if obj.code == 'system_admin':
            return User.objects.filter(platform_role=User.PlatformRole.SYSTEM_ADMIN).count()
        from apps.projects.models import TeamMember
        return (
            TeamMember.objects.filter(project_role=obj.code)
            .values('user_id')
            .distinct()
            .count()
        )
