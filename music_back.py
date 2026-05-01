import time
import threading
import requests
import yt_dlp
from flask import Flask, request, jsonify, Response, stream_with_context

app = Flask(__name__)

# ======================== URL POOL MANAGER ========================
class URLPoolManager:
    def __init__(self):
        self.thresholds = [200, 500, 1000, 2000, 4000, 8000, 16000, 32000, 64000]
        self.max_urls = 90
        self.pool = {}
        self.lock = threading.Lock()
        self._start_cleanup_thread()

    def _start_cleanup_thread(self):
        def cleanup():
            while True:
                time.sleep(300)
                cutoff = time.time() - 19800
                with self.lock:
                    for tid in list(self.pool.keys()):
                        self.pool[tid] = [u for u in self.pool[tid] if u["created"] > cutoff]
                        if not self.pool[tid]:
                            del self.pool[tid]
        threading.Thread(target=cleanup, daemon=True).start()

    def _fetch_url(self, track_id):
        try:
            # 🔑 CRITICAL: Use iOS player client + Node.js runtime to bypass bot checks
            opts = {
                'quiet': True,
                'format': 'bestaudio[ext=m4a]/bestaudio[ext=mp4]/bestaudio/best',
                'noplaylist': True,
                'socket_timeout': 15,
                'extractor_args': {
                    'youtube': {
                        'player_client': 'ios,web',  # iOS API is less protected
                        'player_skip': 'webpage,meta'  # Skip heavy JS parsing
                    }
                },
                'js_runtimes': ['node']  # Use Node.js for JS evaluation
            }
            with yt_dlp.YoutubeDL(opts) as ydl:
                info = ydl.extract_info(f"https://www.youtube.com/watch?v={track_id}", download=False)
                url = info.get('url')
                if not url:
                    # Fallback: try android client
                    opts['extractor_args']['youtube']['player_client'] = 'android,web'
                    with yt_dlp.YoutubeDL(opts) as ydl2:
                        info2 = ydl2.extract_info(f"https://www.youtube.com/watch?v={track_id}", download=False)
                        url = info2.get('url')
                if not url: raise ValueError("No URL after fallbacks")
                return {"url": url, "count": 0, "created": time.time()}
        except Exception as e:
            print(f"[Pool] Fetch failed {track_id}: {e}")
            return {"url": None, "count": 0, "created": time.time()}

    def get_stream_url(self, track_id):
        with self.lock:
            urls = self.pool.setdefault(track_id, [])
            if not urls or urls[0]["url"] is None:
                urls.append(self._fetch_url(track_id))

            total = sum(u["count"] for u in urls)
            idx = 0
            for i, thresh in enumerate(self.thresholds):
                if total >= thresh:
                    idx = i + 1

            if idx >= len(urls) and len(urls) < self.max_urls:
                urls.append(self._fetch_url(track_id))

            target = urls[min(idx, len(urls)-1)]
            target["count"] += 1
            return target["url"]

    def force_refresh(self, track_id):
        with self.lock:
            urls = self.pool.get(track_id, [])
            urls.append(self._fetch_url(track_id))
            self.pool[track_id] = urls[-self.max_urls:]

url_pool = URLPoolManager()

# ======================== CORS ========================
@app.after_request
def add_cors(response):
    response.headers['Access-Control-Allow-Origin'] = '*'
    response.headers['Access-Control-Allow-Methods'] = 'GET, POST, OPTIONS'
    response.headers['Access-Control-Allow-Headers'] = 'Content-Type, Range, Authorization'
    return response

@app.route('/', defaults={'path': ''}, methods=['OPTIONS'])
@app.route('/<path:path>', methods=['OPTIONS'])
def cors_preflight(path):
    return '', 200

# ======================== API ROUTES ========================
@app.route('/api/search', methods=['POST'])
def api_search():
    q = request.json.get('query', '').strip()
    if not q: return jsonify([])
    try:
        opts = {
            'extract_flat': True, 
            'quiet': True,
            'extractor_args': {'youtube': {'player_client': 'ios'}}
        }
        with yt_dlp.YoutubeDL(opts) as ydl:
            info = ydl.extract_info(f"ytsearch10:{q}", download=False)
            return jsonify([{
                "id": e.get('id', ''),
                "title": e.get('title', 'Unknown'),
                "thumbnail": e.get('thumbnails', [{}])[-1].get('url', ''),
                "duration": e.get('duration', 0)
            } for e in info.get('entries', []) if e.get('id')])
    except Exception as ex:
        return jsonify({"error": str(ex)}), 500

@app.route('/api/metadata/<track_id>', methods=['GET'])
def api_metadata(track_id):
    try:
        opts = {'quiet': True, 'format': 'bestaudio/best', 'extractor_args': {'youtube': {'player_client': 'ios'}}}
        with yt_dlp.YoutubeDL(opts) as ydl:
            info = ydl.extract_info(f"https://www.youtube.com/watch?v={track_id}", download=False)
            return jsonify({
                "title": info.get('title'),
                "artist": info.get('artist') or "Unknown",
                "duration": info.get('duration', 0),
                "artwork": info.get('thumbnails', [{}])[-1].get('url', '')
            })
    except Exception:
        return jsonify({"error": "Not found"}), 404

@app.route('/api/play/<track_id>', methods=['POST'])
def api_play(track_id):
    url = url_pool.get_stream_url(track_id)
    if not url: return jsonify({"error": "Stream unavailable"}), 500
    return jsonify({"stream_url": f"/api/stream/{track_id}", "track_id": track_id})

@app.route('/api/stream/<track_id>', methods=['GET'])
def api_stream(track_id):
    url = url_pool.get_stream_url(track_id)
    if not url:
        return jsonify({"error": "Stream unavailable"}), 503

    headers = {
        'User-Agent': 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1',
        'Referer': 'https://www.youtube.com/',
        'Origin': 'https://www.youtube.com',
        'Accept': '*/*',
        'Accept-Encoding': 'identity',
        'Range': request.headers.get('Range', 'bytes=0-')
    }

    try:
        resp = requests.get(url, headers=headers, stream=True, timeout=30)
    except Exception as e:
        return jsonify({"error": f"Connection failed: {str(e)}"}), 502

    if resp.status_code in (403, 410, 404):
        url_pool.force_refresh(track_id)
        return jsonify({"error": "URL expired. Retrying...", "retry": True}), 403

    client_headers = {
        'Accept-Ranges': 'bytes',
        'Cache-Control': 'no-store, no-cache, must-revalidate',
    }
    for h in ['Content-Type', 'Content-Length', 'Content-Range']:
        if h in resp.headers:
            client_headers[h] = resp.headers[h]

    def stream_gen():
        for chunk in resp.iter_content(chunk_size=65536):
            if chunk: yield chunk

    return Response(stream_with_context(stream_gen()), status=resp.status_code, headers=client_headers)

@app.route('/api/download/<track_id>', methods=['POST'])
def api_download(track_id):
    url = url_pool.get_stream_url(track_id)
    if not url: return jsonify({"error": "Download failed"}), 500
    
    resp = requests.get(url, stream=True, headers={
        'User-Agent': 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X)',
        'Referer': 'https://www.youtube.com/',
        'Accept-Encoding': 'identity'
    })
    
    def dl_gen():
        for chunk in resp.iter_content(chunk_size=65536):
            if chunk: yield chunk
            
    return Response(dl_gen(), headers={
        'Content-Disposition': f'attachment; filename="track_{track_id}.m4a"',
        'Content-Type': resp.headers.get('Content-Type', 'audio/mp4')
    })

@app.route('/api/mix', methods=['POST'])
def api_mix():
    data = request.json
    seed_ids = data.get('track_ids', [])
    if not seed_ids: return jsonify({"error": "No seed tracks"}), 400

    seed = seed_ids[0]
    try:
        opts = {'extract_flat': True, 'quiet': True, 'extractor_args': {'youtube': {'player_client': 'ios'}}}
        with yt_dlp.YoutubeDL(opts) as ydl:
            meta = ydl.extract_info(f"https://www.youtube.com/watch?v={seed}", download=False)
            title = meta.get('title', '')
            artist = meta.get('artist', title.split('-')[0] if '-' in title else 'music')
            
            info = ydl.extract_info(f"ytsearch10:{artist} similar music", download=False)
            return jsonify([{
                "id": e.get('id', ''),
                "title": e.get('title', ''),
                "thumbnail": e.get('thumbnails', [{}])[-1].get('url', '')
            } for e in info.get('entries', []) if e.get('id') and e.get('id') not in seed_ids])
    except Exception as ex:
        return jsonify({"error": str(ex)}), 500

if __name__ == '__main__':
    print("🎵 Fixed Backend Ready: http://0.0.0.0:5000")
    print("✅ Ensure Node.js is installed: node --version")
    app.run(host='0.0.0.0', port=5000, threaded=True)
