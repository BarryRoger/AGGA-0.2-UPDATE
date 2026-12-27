def localized(primary: str, alt: str = '') -> dict:
    """Returns a LocalizedText object { ar, en } compatible with agga-ui."""
    text = (primary or '').strip()
    alt_text = (alt or '').strip() or text
    return {'ar': text, 'en': alt_text}


def extract_text(value) -> str:
    """Accepts either a plain string or a { ar, en } dict and returns a clean string."""
    if value is None:
        return ''
    if isinstance(value, dict):
        return str(value.get('ar') or value.get('en') or '').strip()
    return str(value).strip()
