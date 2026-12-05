"""Serve the study site and the attached textbook on the local machine."""
import argparse
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
import re
import shutil
from urllib.parse import urlsplit

PROJECT = Path(__file__).resolve().parent
TEXTBOOK = PROJECT.parent / "NSCA-CPT第三版卷一美国国家体能协会私人教练认证指南.pdf"


class StudyHandler(SimpleHTTPRequestHandler):
    def do_GET(self):
        if urlsplit(self.path).path == "/textbook.pdf":
            self.send_textbook(include_body=True)
        else:
            super().do_GET()

    def do_HEAD(self):
        if urlsplit(self.path).path == "/textbook.pdf":
            self.send_textbook(include_body=False)
        else:
            super().do_HEAD()

    def list_directory(self, path):
        self.send_error(404)
        return None

    def send_textbook(self, include_body):
        try:
            textbook = TEXTBOOK.open("rb")
        except OSError:
            self.send_error(404, "Textbook PDF unavailable")
            return

        with textbook:
            size = TEXTBOOK.stat().st_size
            start, end = 0, size - 1
            header = self.headers.get("Range")
            if header:
                match = re.fullmatch(r"bytes=([0-9]*)-([0-9]*)", header.strip())
                if match and match[1]:
                    start = int(match[1])
                    end = min(int(match[2]), end) if match[2] else end
                elif match and match[2]:
                    start = max(0, size - int(match[2]))
                else:
                    start = size
                if start > end:
                    self.send_response(416)
                    self.send_header("Content-Range", f"bytes */{size}")
                    self.send_header("Content-Length", "0")
                    self.end_headers()
                    return

            self.send_response(206 if header else 200)
            self.send_header("Content-Type", "application/pdf")
            self.send_header("Accept-Ranges", "bytes")
            self.send_header("Content-Length", str(end - start + 1))
            if header:
                self.send_header("Content-Range", f"bytes {start}-{end}/{size}")
            self.end_headers()

            if not include_body:
                return
            try:
                if not header:
                    shutil.copyfileobj(textbook, self.wfile, length=256 * 1024)
                    return
                textbook.seek(start)
                remaining = end - start + 1
                while remaining:
                    chunk = textbook.read(min(remaining, 256 * 1024))
                    if not chunk:
                        break
                    self.wfile.write(chunk)
                    remaining -= len(chunk)
            except (BrokenPipeError, ConnectionResetError):
                pass


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--bind", default="127.0.0.1", help="IPv4 address to listen on")
    parser.add_argument("--port", type=int, default=8765)
    args = parser.parse_args()
    handler = partial(StudyHandler, directory=str(PROJECT / "dist"))
    with ThreadingHTTPServer((args.bind, args.port), handler) as server:
        print(f"训练学研习室 listening on {args.bind}:{server.server_port}", flush=True)
        try:
            server.serve_forever()
        except KeyboardInterrupt:
            pass


if __name__ == "__main__":
    main()
