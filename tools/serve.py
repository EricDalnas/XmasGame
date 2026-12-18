"""Tiny no-cache dev server. Run:  python tools/serve.py [port]
Open the printed LAN address on your phone (same Wi-Fi) to play on mobile."""
import http.server
import os
import socket
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PORT = int(sys.argv[1]) if len(sys.argv) > 1 else 8000


class Handler(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=ROOT, **kwargs)

    def end_headers(self):
        self.send_header("Cache-Control", "no-store")
        super().end_headers()

    def log_message(self, *args):
        pass


def lan_ip():
    s = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
    try:
        s.connect(("10.255.255.255", 1))
        return s.getsockname()[0]
    except OSError:
        return "localhost"
    finally:
        s.close()


if __name__ == "__main__":
    print(f"Desktop: http://localhost:{PORT}/")
    print(f"Phone:   http://{lan_ip()}:{PORT}/   (same Wi-Fi)")
    http.server.ThreadingHTTPServer(("0.0.0.0", PORT), Handler).serve_forever()
