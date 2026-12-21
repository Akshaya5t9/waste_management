import json
import os
from pathlib import Path
from urllib.error import HTTPError, URLError
from urllib.parse import quote, unquote, urlparse
from urllib.request import Request, urlopen

UPLOAD_DIR = os.getenv("UPLOAD_DIR", "uploads")
SUPABASE_URL = os.getenv("SUPABASE_URL", "").rstrip("/")
SUPABASE_SERVICE_ROLE_KEY = os.getenv("SUPABASE_SERVICE_ROLE_KEY", "")
SUPABASE_STORAGE_BUCKET = os.getenv("SUPABASE_STORAGE_BUCKET", "waste-images")


class StorageError(RuntimeError):
    pass


def remote_storage_enabled():
    return bool(SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY)


def validate_storage_config():
    if bool(SUPABASE_URL) != bool(SUPABASE_SERVICE_ROLE_KEY):
        raise RuntimeError(
            "SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY must both be configured."
        )


def _supabase_headers(content_type):
    return {
        "Authorization": f"Bearer {SUPABASE_SERVICE_ROLE_KEY}",
        "apikey": SUPABASE_SERVICE_ROLE_KEY,
        "Content-Type": content_type,
    }


def _request(url, data, method, content_type):
    request = Request(
        url,
        data=data,
        headers=_supabase_headers(content_type),
        method=method,
    )
    try:
        with urlopen(request, timeout=30) as response:
            return response.read()
    except HTTPError as exc:
        raise StorageError(f"Image storage returned HTTP {exc.code}.") from exc
    except URLError as exc:
        raise StorageError("Could not connect to image storage.") from exc


def store_image(filename, content, content_type):
    if not remote_storage_enabled():
        path = Path(UPLOAD_DIR) / filename
        path.write_bytes(content)
        return f"/uploads/{filename}"

    encoded_filename = quote(filename, safe="")
    bucket = quote(SUPABASE_STORAGE_BUCKET, safe="")
    object_url = f"{SUPABASE_URL}/storage/v1/object/{bucket}/{encoded_filename}"
    _request(object_url, content, "POST", content_type)
    return f"{SUPABASE_URL}/storage/v1/object/public/{bucket}/{encoded_filename}"


def delete_image(image_url):
    if not remote_storage_enabled():
        parsed_path = urlparse(image_url).path
        prefix = "/uploads/"
        if not parsed_path.startswith(prefix):
            return
        filename = unquote(parsed_path[len(prefix):])
        path = (Path(UPLOAD_DIR) / filename).resolve()
        if path.parent != Path(UPLOAD_DIR).resolve():
            return
        if path.exists():
            path.unlink()
        return

    parsed_url = urlparse(image_url)
    expected_prefix = (
        f"/storage/v1/object/public/{SUPABASE_STORAGE_BUCKET}/"
    )
    if parsed_url.netloc != urlparse(SUPABASE_URL).netloc:
        return
    if not parsed_url.path.startswith(expected_prefix):
        return

    filename = unquote(parsed_url.path[len(expected_prefix):])
    bucket = quote(SUPABASE_STORAGE_BUCKET, safe="")
    delete_url = f"{SUPABASE_URL}/storage/v1/object/{bucket}"
    payload = json.dumps({"prefixes": [filename]}).encode("utf-8")
    _request(delete_url, payload, "DELETE", "application/json")
