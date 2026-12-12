"""Serve the intentionally vulnerable XSS training pages on loopback only."""
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
import os

PAGES = Path(__file__).resolve().parent / "pages"
os.chdir(PAGES)

class QuietHandler(SimpleHTTPRequestHandler):
    def log_message(self, format, *args):
        print("[XSS LAB]", format % args)

if __name__ == "__main__":
    server = ThreadingHTTPServer(("127.0.0.1", 8765), QuietHandler)
    print("XSS training lab: http://127.0.0.1:8765")
    print("Loopback only. Stop with Ctrl+C.")
    server.serve_forever()
