#!/usr/bin/env python3
"""Static file server for checking glass pages in headless browsers.

    python3 serve.py <directory> [port=4180]

Extras over `python3 -m http.server`:
  * Cache-Control: no-store, so edited JS is always re-fetched.
  * `<page>.html?hold=<ms>` (or a directory URL such as `/?hold=<ms>`, served as its index.html) injects an <img> that answers after <ms>. `firefox --screenshot` shoots
    as soon as the load event fires — before the displacement maps have decoded and the first
    animation frames have run — and a pending image holds that event back.
"""
import http.server
import os
import re
import sys
import time
import urllib.parse

ROOT = os.path.abspath(sys.argv[1] if len(sys.argv) > 1 else '.')
PORT = int(sys.argv[2]) if len(sys.argv) > 2 else 4180
GIF = bytes.fromhex('47494638396101000100800000000000ffffff21f90401000000002c00000000010001000002024401003b')


def _int(value, default):
    try:
        return max(0, int(value))
    except ValueError:
        return default


class Handler(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=ROOT, **kwargs)

    def end_headers(self):
        self.send_header('Cache-Control', 'no-store')
        super().end_headers()

    def do_GET(self):
        url = urllib.parse.urlparse(self.path)
        query = urllib.parse.parse_qs(url.query)
        if url.path == '/__delay':
            time.sleep(min(_int(query.get('ms', ['1000'])[0], 1000), 20000) / 1000)
            return self._send(GIF, 'image/gif')
        page = url.path + 'index.html' if url.path.endswith('/') else url.path
        # Chrome needs byte ranges to seek in the site's short audio example.
        if page.endswith('.mp3'):
            path = self.translate_path(page)
            if os.path.isfile(path):
                return self._audio(path)
        if page.endswith('.html') and 'hold' in query:
            path = os.path.normpath(os.path.join(ROOT, urllib.parse.unquote(page).lstrip('/')))
            if os.path.commonpath([ROOT, path]) != ROOT or not os.path.isfile(path):
                return super().do_GET()
            with open(path, 'rb') as f:
                body = f.read()
            ms = _int(query['hold'][0], 2500)
            body = body.replace(b'</body>', f'<img src="/__delay?ms={ms}" alt="" hidden></body>'.encode(), 1)
            return self._send(body, 'text/html; charset=utf-8')
        return super().do_GET()

    def _audio(self, path):
        with open(path, 'rb') as audio:
            size = os.fstat(audio.fileno()).st_size
            start, stop = 0, size
            match = re.fullmatch(r'bytes=(\d{0,19})-(\d{0,19})', self.headers.get('Range', ''))
            partial = match and any(match.groups())
            if partial:
                left, right = match.groups()
                if left:
                    start = int(left)
                    if right:
                        stop = min(size, int(right) + 1)
                else:
                    start = max(0, size - int(right))
                if start >= stop:
                    self.send_response(416)
                    self.send_header('Content-Range', f'bytes */{size}')
                    self.send_header('Content-Length', '0')
                    self.end_headers()
                    return
            self.send_response(206 if partial else 200)
            self.send_header('Content-Type', 'audio/mpeg')
            self.send_header('Accept-Ranges', 'bytes')
            if partial:
                self.send_header('Content-Range', f'bytes {start}-{stop - 1}/{size}')
            self.send_header('Content-Length', str(stop - start))
            self.end_headers()
            audio.seek(start)
            while audio.tell() < stop:
                chunk = audio.read(min(65536, stop - audio.tell()))
                if not chunk:
                    break
                self.wfile.write(chunk)

    def _send(self, body, content_type):
        self.send_response(200)
        self.send_header('Content-Type', content_type)
        self.send_header('Content-Length', str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def log_message(self, *args):
        pass


if __name__ == '__main__':
    print(f'serving {ROOT} on http://127.0.0.1:{PORT}')
    http.server.ThreadingHTTPServer(('127.0.0.1', PORT), Handler).serve_forever()
