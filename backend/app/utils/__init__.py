import hashlib
import html
import re
from urllib.parse import parse_qsl, urlencode, urlparse, urlunparse


_CONTROL_CHARS_RE = re.compile(r"[\x00-\x08\x0b\x0c\x0e-\x1f\x7f]")
_TRACKING_PARAMS = {
    "utm_source",
    "utm_medium",
    "utm_campaign",
    "utm_term",
    "utm_content",
    "fbclid",
    "gclid",
    "ref",
}


def sanitize_text(value: str) -> str:
    """Strip control characters and normalize whitespace without corrupting content."""
    cleaned = _CONTROL_CHARS_RE.sub("", value)
    return html.escape(cleaned.strip(), quote=False)


def sha256_text(content: str) -> str:
    """Compute SHA-256 hex digest of normalized UTF-8 text."""
    normalized = " ".join(content.split()).encode("utf-8")
    return hashlib.sha256(normalized).hexdigest()


def canonicalize_url(raw_url: str) -> tuple[str, str]:
    """Normalize a URL for Copy Check duplicate detection and return (canonical_url, domain)."""
    parsed = urlparse(raw_url.strip())
    scheme = (parsed.scheme or "https").lower()
    netloc = parsed.netloc.lower()
    if netloc.startswith("www."):
        netloc = netloc[4:]
    if netloc.endswith(":80") and scheme == "http":
        netloc = netloc[:-3]
    elif netloc.endswith(":443") and scheme == "https":
        netloc = netloc[:-4]

    path = re.sub(r"/+", "/", parsed.path or "/")
    if path != "/" and path.endswith("/"):
        path = path[:-1]

    filtered_params = [
        (k, v) for k, v in parse_qsl(parsed.query, keep_blank_values=False)
        if k.lower() not in _TRACKING_PARAMS
    ]
    filtered_params.sort(key=lambda item: item[0])
    query = urlencode(filtered_params)

    canonical = urlunparse((scheme, netloc, path, "", query, ""))
    domain = netloc.split(":")[0]
    return canonical, domain
