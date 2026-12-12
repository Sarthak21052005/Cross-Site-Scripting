"""Safe bounded HTTP fetching with an explicit, development-only XSS lab exception."""
from __future__ import annotations

import ipaddress
import os
import socket
from urllib.parse import urljoin, urlsplit, urlunsplit

import requests


class FetchError(ValueError):
    pass


DEFAULT_TIMEOUT = (5, 15)
MAX_RESPONSE_BYTES = 2 * 1024 * 1024
MAX_REDIRECTS = 5
USER_AGENT = "XSS-Research-Scanner/1.0"
LAB_MODE = os.environ.get("XSS_LAB_MODE") == "1"
LAB_HOST = "127.0.0.1"
LAB_PORT = 8765


def validate_public_url(url: str) -> str:
    if not isinstance(url, str) or not url.strip():
        raise FetchError("A URL is required.")

    url = url.strip()
    parts = urlsplit(url)

    if parts.scheme.lower() not in {"http", "https"}:
        raise FetchError("Only http:// and https:// URLs are allowed.")
    if not parts.hostname:
        raise FetchError("The URL must include a hostname.")
    if parts.username or parts.password:
        raise FetchError("URLs containing embedded credentials are not allowed.")

    host = parts.hostname.rstrip(".").lower()
    port = parts.port or (443 if parts.scheme.lower() == "https" else 80)

    # This exception is deliberately narrow: exact IPv4 loopback + exact port,
    # HTTP only, and only when an operator explicitly enables lab mode.
    if LAB_MODE and parts.scheme.lower() == "http" and host == LAB_HOST and port == LAB_PORT:
        return urlunsplit(("http", f"{LAB_HOST}:{LAB_PORT}", parts.path or "/", parts.query, ""))

    if parts.port not in (None, 80, 443):
        raise FetchError("Only standard HTTP/HTTPS ports (80 and 443) are allowed.")
    if host in {"localhost", "localhost.localdomain"} or host.endswith(".localhost"):
        raise FetchError("Localhost targets are not allowed.")

    try:
        addresses = {ipaddress.ip_address(host)}
    except ValueError:
        try:
            records = socket.getaddrinfo(
                host, port, type=socket.SOCK_STREAM
            )
            addresses = {ipaddress.ip_address(record[4][0]) for record in records}
        except socket.gaierror as exc:
            raise FetchError("The hostname could not be resolved.") from exc

    if not addresses:
        raise FetchError("The hostname did not resolve to an IP address.")

    for address in addresses:
        if not address.is_global:
            raise FetchError("Private, loopback, link-local, multicast, and reserved IP targets are blocked.")

    return urlunsplit((parts.scheme.lower(), parts.netloc, parts.path or "/", parts.query, ""))


def fetch_public_url(url: str, timeout=DEFAULT_TIMEOUT,
                     max_bytes: int = MAX_RESPONSE_BYTES) -> dict:
    """Fetch a public URL or the one explicitly enabled local lab endpoint."""
    current_url = validate_public_url(url)
    session = requests.Session()
    session.trust_env = False
    headers = {
        "User-Agent": USER_AGENT,
        "Accept": "text/html,application/javascript,text/javascript,*/*;q=0.5",
    }

    try:
        for redirect_count in range(MAX_REDIRECTS + 1):
            response = session.get(
                current_url, headers=headers, timeout=timeout,
                allow_redirects=False, stream=True, verify=True
            )

            if response.is_redirect or response.is_permanent_redirect:
                location = response.headers.get("Location")
                response.close()
                if not location:
                    raise FetchError("The server returned a redirect without a Location header.")
                if redirect_count >= MAX_REDIRECTS:
                    raise FetchError("Too many redirects.")
                current_url = validate_public_url(urljoin(current_url, location))
                continue

            response.raise_for_status()
            chunks = []
            total = 0
            for chunk in response.iter_content(chunk_size=16_384):
                if not chunk:
                    continue
                total += len(chunk)
                if total > max_bytes:
                    response.close()
                    raise FetchError(f"Response exceeds the {max_bytes}-byte analysis limit.")
                chunks.append(chunk)

            raw = b"".join(chunks)
            encoding = response.encoding or "utf-8"
            content_type = response.headers.get("Content-Type", "")
            status_code = response.status_code
            final_url = response.url
            response.close()

            try:
                body = raw.decode(encoding, errors="replace")
            except LookupError:
                body = raw.decode("utf-8", errors="replace")

            return {
                "url": final_url,
                "status_code": status_code,
                "content_type": content_type,
                "text": body,
                "bytes_received": len(raw),
            }

        raise FetchError("Unable to complete the request.")
    except requests.Timeout as exc:
        raise FetchError("The target server timed out.") from exc
    except requests.RequestException as exc:
        raise FetchError(f"HTTP request failed: {exc.__class__.__name__}.") from exc
    finally:
        session.close()
