from drf_spectacular.extensions import OpenApiAuthenticationExtension
from rest_framework import exceptions
from rest_framework_simplejwt.authentication import JWTAuthentication
from apps.accounts.models import User


class ActiveUserJWTAuthentication(JWTAuthentication):
    """
    Extends SimpleJWT authentication to enforce real-time account status checks.
    If a System Administrator suspends an account, any existing valid Access Token
    is rejected immediately on the next API call.
    """

    def get_user(self, validated_token):
        user = super().get_user(validated_token)
        if user.status == User.AccountStatus.SUSPENDED:
            raise exceptions.AuthenticationFailed(
                'Your account has been suspended by a System Administrator.',
                code='account_suspended',
            )
        if user.status == User.AccountStatus.PENDING_VERIFICATION:
            raise exceptions.AuthenticationFailed(
                'Please verify your email address before accessing AGGA.',
                code='account_unverified',
            )
        return user


class ActiveUserJWTAuthenticationScheme(OpenApiAuthenticationExtension):
    target_class = 'apps.accounts.authentication.ActiveUserJWTAuthentication'
    name = 'jwtAuth'

    def get_security_definition(self, auto_schema):
        return {
            'type': 'http',
            'scheme': 'bearer',
            'bearerFormat': 'JWT',
        }
