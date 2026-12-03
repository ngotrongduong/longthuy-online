# Receives a pasted picture from a browser tab and saves it to disk.
# Used by the daily free-credits task to get a ChatGPT reference picture out of the
# chatgpt.com tab: chatgpt.com's CSP blocks a direct fetch to localhost, so the
# picture is copied to the clipboard there and pasted into the page this serves.
# Run: python tools/picture_receiver.py <out_path> [port]
import sys
import threading
from http.server import BaseHTTPRequestHandler, HTTPServer

OUT = sys.argv[1]
PORT = int(sys.argv[2]) if len(sys.argv) > 2 else 18957

PAGE = b"""<!doctype html><meta charset=utf-8><title>paste here</title>
<body style="font:20px sans-serif;padding:40px">Press Ctrl+V to save the picture.<div id=s></div>
<script>
document.addEventListener('paste', async e => {
  for (const it of e.clipboardData.items) {
    if (it.type.startsWith('image/')) {
      const b = it.getAsFile();
      const buf = await b.arrayBuffer();
      const r = await fetch('/save', {method:'POST', body: buf});
      document.getElementById('s').textContent = 'saved: ' + (await r.text());
      return;
    }
  }
  document.getElementById('s').textContent = 'no image in clipboard';
});
</script>"""


class H(BaseHTTPRequestHandler):
    def do_GET(self):
        self.send_response(200)
        self.send_header('Content-Type', 'text/html')
        self.end_headers()
        self.wfile.write(PAGE)

    def do_POST(self):
        n = int(self.headers.get('Content-Length', '0'))
        data = self.rfile.read(n)
        with open(OUT, 'wb') as f:
            f.write(data)
        self.send_response(200)
        self.send_header('Content-Type', 'text/plain')
        self.send_header('Access-Control-Allow-Origin', '*')
        self.end_headers()
        self.wfile.write(('%s (%d bytes)' % (OUT, len(data))).encode())
        print('SAVED %s %d bytes' % (OUT, len(data)), flush=True)
        # One picture per run: a receiver left running once swallowed the next
        # day's paste and wrote it over the previous day's file (2026-12-02).
        threading.Thread(target=self.server.shutdown, daemon=True).start()

    def log_message(self, *a):
        pass


class Server(HTTPServer):
    # Windows lets a second socket share a busy port, which is how a stale
    # receiver stole another run's paste. Fail loudly instead.
    allow_reuse_address = False


Server(('127.0.0.1', PORT), H).serve_forever()
