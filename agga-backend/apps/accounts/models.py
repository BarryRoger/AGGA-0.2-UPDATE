import uuid
from django.contrib.auth.models import AbstractBaseUser, BaseUserManager, PermissionsMixin
from django.db import models


def generate_user_id():
    return f"usr-{uuid.uuid4().hex[:8]}"


class UserManager(BaseUserManager):
    def create_user(self, email, password=None, **extra_fields):
        if not email:
            raise ValueError('Email address is required.')
        email = self.normalize_email(email).lower()
        extra_fields.setdefault('platform_role', User.PlatformRole.USER)
        extra_fields.setdefault('status', User.AccountStatus.ACTIVE)
        user = self.model(email=email, **extra_fields)
        user.set_password(password)
        user.save(using=self._db)
        return user

    def create_superuser(self, email, password=None, **extra_fields):
        extra_fields.setdefault('platform_role', User.PlatformRole.SYSTEM_ADMIN)
        extra_fields.setdefault('status', User.AccountStatus.ACTIVE)
        extra_fields.setdefault('is_staff', True)
        extra_fields.setdefault('is_superuser', True)
        return self.create_user(email, password, **extra_fields)


class User(AbstractBaseUser, PermissionsMixin):
    class PlatformRole(models.TextChoices):
        USER = 'user', 'Standard User'
        SYSTEM_ADMIN = 'system_admin', 'System Administrator'

    class AccountStatus(models.TextChoices):
        ACTIVE = 'active', 'Active'
        SUSPENDED = 'suspended', 'Suspended'
        PENDING_VERIFICATION = 'pending_verification', 'Pending Verification'

    id = models.CharField(max_length=40, primary_key=True, default=generate_user_id, editable=False)
    email = models.EmailField(unique=True, db_index=True)
    full_name = models.CharField(max_length=150)
    full_name_en = models.CharField(max_length=150, blank=True, default='')
    initials = models.CharField(max_length=6, blank=True, default='')
    avatar_color = models.CharField(max_length=20, default='#1d4ed8')
    platform_role = models.CharField(
        max_length=20,
        choices=PlatformRole.choices,
        default=PlatformRole.USER,
    )
    status = models.CharField(
        max_length=30,
        choices=AccountStatus.choices,
        default=AccountStatus.ACTIVE,
    )
    specialty = models.CharField(max_length=150, blank=True, default='')
    specialty_en = models.CharField(max_length=150, blank=True, default='')
    is_staff = models.BooleanField(default=False)
    is_active = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    objects = UserManager()

    USERNAME_FIELD = 'email'
    REQUIRED_FIELDS = ['full_name']

    class Meta:
        ordering = ['-created_at']

    def save(self, *args, **kwargs):
        self.email = self.email.strip().lower()
        if not self.initials and self.full_name:
            parts = self.full_name.strip().split()
            if len(parts) >= 2:
                self.initials = f"{parts[0][0]}{parts[1][0]}".upper()
            else:
                self.initials = self.full_name[:2].upper()
        self.is_active = self.status != self.AccountStatus.SUSPENDED
        super().save(*args, **kwargs)

    def __str__(self):
        return f"{self.full_name} ({self.email})"


class PlatformRoleDefinition(models.Model):
    id = models.CharField(max_length=40, primary_key=True)
    code = models.CharField(max_length=30, unique=True)
    name_ar = models.CharField(max_length=120)
    name_en = models.CharField(max_length=120)
    description_ar = models.TextField(blank=True, default='')
    description_en = models.TextField(blank=True, default='')
    permissions = models.JSONField(default=list)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['id']

    def __str__(self):
        return self.code
