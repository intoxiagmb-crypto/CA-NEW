"""Serve the static project locally; there are no form or API endpoints."""
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from functools import partial


class QuietHandler(SimpleHTTPRequestHandler):
    def log_message(self, format, *args):
        pass


class DevelopmentServer(ThreadingHTTPServer):
    request_queue_size = 128


root = Path(__file__).resolve().parents[1]
server = DevelopmentServer(("127.0.0.1", 8000), partial(QuietHandler, directory=str(root)))
print("VVK preview: http://localhost:8000/ — press Ctrl+C to stop", flush=True)
try:
    server.serve_forever()
except KeyboardInterrupt:
    server.server_close()
