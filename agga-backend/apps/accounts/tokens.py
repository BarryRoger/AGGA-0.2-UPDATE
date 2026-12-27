from django.core.signing import BadSignature, SignatureExpired, TimestampSigner

VERIFY_EMAIL_SALT = 'agga-verify-email'
RESET_PASSWORD_SALT = 'agga-reset-password'


def make_email_verification_token(user_id: str) -> str:
    signer = TimestampSigner(salt=VERIFY_EMAIL_SALT)
    return signer.sign(user_id)


def verify_email_token(token: str, max_age_seconds: int = 86400) -> str | None:
    signer = TimestampSigner(salt=VERIFY_EMAIL_SALT)
    try:
        return signer.unsign(token, max_age=max_age_seconds)
    except (BadSignature, SignatureExpired):
        return None


def make_password_reset_token(user_id: str) -> str:
    signer = TimestampSigner(salt=RESET_PASSWORD_SALT)
    return signer.sign(user_id)


def verify_password_reset_token(token: str, max_age_seconds: int = 3600) -> str | None:
    signer = TimestampSigner(salt=RESET_PASSWORD_SALT)
    try:
        return signer.unsign(token, max_age=max_age_seconds)
    except (BadSignature, SignatureExpired):
        return None
