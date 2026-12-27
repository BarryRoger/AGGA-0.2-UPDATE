from django.conf import settings
from django.core.mail import send_mail
from rest_framework import status
from rest_framework.permissions import AllowAny
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework_simplejwt.exceptions import TokenError
from rest_framework_simplejwt.tokens import RefreshToken

from apps.accounts.models import User
from apps.accounts.permissions import IsActiveUser
from apps.accounts.serializers import (
    ForgotPasswordSerializer,
    LoginSerializer,
    ProfileUpdateSerializer,
    RegisterSerializer,
    ResetPasswordSerializer,
    UserSerializer,
    VerifyEmailSerializer,
)
from apps.accounts.tokens import (
    make_email_verification_token,
    make_password_reset_token,
    verify_email_token,
    verify_password_reset_token,
)


def _set_refresh_cookie(response: Response, refresh_token: str) -> None:
    response.set_cookie(
        key=settings.REFRESH_COOKIE_NAME,
        value=refresh_token,
        httponly=True,
        secure=settings.REFRESH_COOKIE_SECURE,
        samesite=settings.REFRESH_COOKIE_SAMESITE,
        path=settings.REFRESH_COOKIE_PATH,
        max_age=7 * 24 * 60 * 60,
    )


def _clear_refresh_cookie(response: Response) -> None:
    response.delete_cookie(
        key=settings.REFRESH_COOKIE_NAME,
        path=settings.REFRESH_COOKIE_PATH,
        samesite=settings.REFRESH_COOKIE_SAMESITE,
    )


class RegisterView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        serializer = RegisterSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        user = serializer.save()

        token = make_email_verification_token(user.id)
        verify_url = f"{settings.FRONTEND_URL}/verify-email-success?token={token}"
        send_mail(
            subject='AGGA — Verify your email address',
            message=f'Welcome to AGGA! Verify your email using this link:\n{verify_url}',
            from_email=settings.DEFAULT_FROM_EMAIL,
            recipient_list=[user.email],
            fail_silently=True,
        )

        payload = {
            'user': UserSerializer(user).data,
            'detail': 'Account created. Please check your email to verify your account.',
        }
        if settings.DEBUG:
            payload['devVerificationToken'] = token
        return Response(payload, status=status.HTTP_201_CREATED)


class VerifyEmailView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        serializer = VerifyEmailSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        user_id = verify_email_token(serializer.validated_data['token'])
        if not user_id:
            return Response(
                {'detail': 'Invalid or expired verification token.'},
                status=status.HTTP_400_BAD_REQUEST,
            )
        user = User.objects.filter(pk=user_id).first()
        if not user:
            return Response({'detail': 'User not found.'}, status=status.HTTP_404_NOT_FOUND)
        if user.status == User.AccountStatus.PENDING_VERIFICATION:
            user.status = User.AccountStatus.ACTIVE
            user.save(update_fields=['status', 'is_active', 'updated_at'])
        return Response({'detail': 'Email verified successfully.', 'user': UserSerializer(user).data})


class LoginView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        serializer = LoginSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        email = serializer.validated_data['email'].strip().lower()
        password = serializer.validated_data['password']

        user = User.objects.filter(email=email).first()
        if not user or not user.check_password(password):
            return Response(
                {'detail': 'Invalid email or password.', 'code': 'invalid_credentials'},
                status=status.HTTP_401_UNAUTHORIZED,
            )

        if user.status == User.AccountStatus.SUSPENDED:
            return Response(
                {'detail': 'This account is suspended.', 'code': 'account_suspended'},
                status=status.HTTP_403_FORBIDDEN,
            )

        if user.status == User.AccountStatus.PENDING_VERIFICATION:
            return Response(
                {'detail': 'Email verification is required before signing in.', 'code': 'account_unverified'},
                status=status.HTTP_403_FORBIDDEN,
            )

        refresh = RefreshToken.for_user(user)
        response = Response(
            {
                'access': str(refresh.access_token),
                'user': UserSerializer(user).data,
            },
            status=status.HTTP_200_OK,
        )
        _set_refresh_cookie(response, str(refresh))
        return response


class RefreshTokenView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        raw_refresh = request.COOKIES.get(settings.REFRESH_COOKIE_NAME) or request.data.get('refresh')
        if not raw_refresh:
            return Response({'detail': 'Refresh token missing.'}, status=status.HTTP_401_UNAUTHORIZED)

        try:
            old_refresh = RefreshToken(raw_refresh)
            user_id = old_refresh.get('user_id')
            user = User.objects.filter(pk=user_id).first()
            if not user or user.status != User.AccountStatus.ACTIVE:
                resp = Response({'detail': 'Account is no longer active.'}, status=status.HTTP_401_UNAUTHORIZED)
                _clear_refresh_cookie(resp)
                return resp

            # Rotate and blacklist old refresh token
            try:
                old_refresh.blacklist()
            except AttributeError:
                pass
            new_refresh = RefreshToken.for_user(user)
            response = Response(
                {
                    'access': str(new_refresh.access_token),
                    'user': UserSerializer(user).data,
                },
                status=status.HTTP_200_OK,
            )
            _set_refresh_cookie(response, str(new_refresh))
            return response
        except TokenError:
            resp = Response({'detail': 'Invalid or expired refresh token.'}, status=status.HTTP_401_UNAUTHORIZED)
            _clear_refresh_cookie(resp)
            return resp


class LogoutView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        raw_refresh = request.COOKIES.get(settings.REFRESH_COOKIE_NAME) or request.data.get('refresh')
        if raw_refresh:
            try:
                token = RefreshToken(raw_refresh)
                token.blacklist()
            except (TokenError, AttributeError):
                pass
        response = Response({'detail': 'Signed out successfully.'}, status=status.HTTP_200_OK)
        _clear_refresh_cookie(response)
        return response


class ForgotPasswordView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        serializer = ForgotPasswordSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        email = serializer.validated_data['email'].strip().lower()
        user = User.objects.filter(email=email).first()

        payload = {'detail': 'If an account with that email exists, a reset link has been sent.'}
        if user:
            token = make_password_reset_token(user.id)
            reset_url = f"{settings.FRONTEND_URL}/reset-password?token={token}"
            send_mail(
                subject='AGGA — Password Reset Request',
                message=f'Reset your AGGA password using this link:\n{reset_url}',
                from_email=settings.DEFAULT_FROM_EMAIL,
                recipient_list=[user.email],
                fail_silently=True,
            )
            if settings.DEBUG:
                payload['devResetToken'] = token
        return Response(payload, status=status.HTTP_200_OK)


class ResetPasswordView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        serializer = ResetPasswordSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        user_id = verify_password_reset_token(serializer.validated_data['token'])
        if not user_id:
            return Response({'detail': 'Invalid or expired reset token.'}, status=status.HTTP_400_BAD_REQUEST)
        user = User.objects.filter(pk=user_id).first()
        if not user:
            return Response({'detail': 'User not found.'}, status=status.HTTP_404_NOT_FOUND)
        user.set_password(serializer.validated_data['password'])
        user.save(update_fields=['password', 'updated_at'])
        return Response({'detail': 'Password updated successfully.'}, status=status.HTTP_200_OK)


class MeView(APIView):
    permission_classes = [IsActiveUser]

    def get(self, request):
        return Response(UserSerializer(request.user).data)

    def patch(self, request):
        serializer = ProfileUpdateSerializer(data=request.data, context={'request': request})
        serializer.is_valid(raise_exception=True)
        user: User = request.user
        data = serializer.validated_data
        if 'fullName' in data:
            user.full_name = data['fullName'].strip()
            user.full_name_en = data['fullName'].strip()
        if 'email' in data:
            user.email = data['email']
        if 'specialty' in data:
            user.specialty = data['specialty'].strip()
            user.specialty_en = data['specialty'].strip()
        user.save()
        return Response(UserSerializer(user).data)


class DirectoryUsersView(APIView):
    """Lightweight directory of active standard users so PMs can add team members."""
    permission_classes = [IsActiveUser]

    def get(self, request):
        qs = User.objects.filter(
            platform_role=User.PlatformRole.USER,
            status=User.AccountStatus.ACTIVE,
        )
        return Response(UserSerializer(qs, many=True).data)
