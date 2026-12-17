#!/usr/bin/env python3
"""Lightweight local server & optional Bhashini API proxy for VyaparSaathi AI.
Zero external dependencies (Python 3 stdlib only).
"""
import json
import os
import posixpath
import urllib.parse
import urllib.request
import urllib.error
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer

DHRUVA_URL = "https://dhruva-api.bhashini.gov.in/services/inference/pipeline"

SERVICE_IDS = {
    "asr": {
        "mr": "ai4bharat/conformer-multilingual-indo_aryan-gpu--t4",
        "hi": "ai4bharat/conformer-hi-gpu--t4",
        "en": "ai4bharat/whisper-medium-en--gpu--t4",
    },
    "tts": {
        "mr": "ai4bharat/indic-tts-coqui-indo_aryan-gpu--t4",
        "hi": "ai4bharat/indic-tts-coqui-indo_aryan-gpu--t4",
        "en": "ai4bharat/indic-tts-coqui-misc-gpu--t4",
    },
    "translation": "ai4bharat/indictrans-v2-all-gpu--t4",
}

ALLOWED_LANGS = {"mr", "hi", "hinglish", "en"}
ALLOWED_AUDIO_FORMATS = {"wav", "mp3", "webm", "ogg"}
ALLOWED_STATIC_EXACT = {
    "/",
    "/index.html",
    "/app.js",
    "/evidence.js",
    "/data/official_sources/fssai/processed_rules/fssai_rules.json",
    "/data/official_sources/fssai/source_manifest.json",
}
ALLOWED_STATIC_PREFIXES = ("/assets/",)
MAX_TTS_BYTES = 16 * 1024
MAX_ASR_BYTES = 2 * 1024 * 1024


class VyaparSaathiHandler(SimpleHTTPRequestHandler):
    def _allowed_origin(self):
        origin = self.headers.get("Origin", "")
        port = self.server.server_port
        allowed = {f"http://127.0.0.1:{port}", f"http://localhost:{port}"}
        return origin if origin in allowed else ""

    def end_headers(self):
        self.send_header("X-Content-Type-Options", "nosniff")
        self.send_header("X-Frame-Options", "DENY")
        origin = self._allowed_origin()
        if origin:
            self.send_header("Access-Control-Allow-Origin", origin)
            self.send_header("Vary", "Origin")
        super().end_headers()

    def _send_json(self, code, payload):
        body = json.dumps(payload).encode("utf-8")
        self.send_response(code)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def _read_json_body(self, max_bytes):
        raw_len = self.headers.get("Content-Length", "0")
        try:
            length = int(raw_len)
        except ValueError:
            return None, (400, "Invalid Content-Length")
        if length < 0 or length > max_bytes:
            return None, (413, "Payload too large")
        raw = self.rfile.read(length) if length > 0 else b"{}"
        try:
            return json.loads(raw.decode("utf-8")), None
        except Exception:
            return None, (400, "Invalid JSON body")

    def _get_inference_key(self):
        return (
            self.headers.get("X-Bhashini-Inference-Key")
            or os.environ.get("BHASHINI_INFERENCE_KEY", "")
        ).strip()

    def do_OPTIONS(self):
        origin = self._allowed_origin()
        if not origin:
            return self._send_json(403, {"error": "Origin not allowed"})
        self.send_response(204)
        self.send_header("Access-Control-Allow-Headers", "Content-Type, X-Bhashini-Inference-Key")
        self.send_header("Access-Control-Allow-Methods", "GET, POST, OPTIONS")
        self.end_headers()

    def do_GET(self):
        clean_path = posixpath.normpath(urllib.parse.urlsplit(self.path).path)
        if clean_path == "/api/bhashini/status":
            configured = bool(self._get_inference_key())
            return self._send_json(200, {"configured": configured, "provider": "Bhashini Dhruva ULCA"})

        if clean_path in ALLOWED_STATIC_EXACT or (
            clean_path.startswith(ALLOWED_STATIC_PREFIXES) and ".." not in clean_path
        ):
            return super().do_GET()

        return self._send_json(404, {"error": "Not found"})

    def list_directory(self, path):
        self.send_error(403, "Directory listing disabled")
        return None

    def do_POST(self):
        if self.path == "/api/tts":
            data, err = self._read_json_body(MAX_TTS_BYTES)
            if err:
                return self._send_json(err[0], {"error": err[1]})
            text = str(data.get("text") or "").strip()[:300]
            lang = str(data.get("lang", "mr")).lower()
            if lang not in ALLOWED_LANGS:
                lang = "hi"
            tl = {"mr": "mr", "hi": "hi", "hinglish": "hi", "en": "en"}[lang]
            if not text:
                return self._send_json(400, {"error": "Empty text"})
            try:
                q = urllib.parse.quote(text)
                url = f"https://translate.google.com/translate_tts?ie=UTF-8&client=tw-ob&tl={tl}&q={q}"
                req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0"})
                with urllib.request.urlopen(req, timeout=10) as resp:
                    audio = resp.read()
                self.send_response(200)
                self.send_header("Content-Type", "audio/mpeg")
                self.send_header("Content-Length", str(len(audio)))
                self.end_headers()
                self.wfile.write(audio)
                return
            except Exception:
                return self._send_json(502, {"error": "TTS service temporarily unavailable"})

        if not self.path.startswith("/api/bhashini/"):
            return self._send_json(404, {"error": "Not found"})

        task = self.path.split("/")[-1]
        max_sz = MAX_ASR_BYTES if task == "asr" else MAX_TTS_BYTES
        data, err = self._read_json_body(max_sz)
        if err:
            return self._send_json(err[0], {"error": err[1]})

        inference_key = self._get_inference_key()
        if not inference_key:
            return self._send_json(400, {"error": "Bhashini inference key not configured", "fallback": True})

        lang = str(data.get("lang", "mr")).lower()
        if lang not in ALLOWED_LANGS:
            return self._send_json(400, {"error": "Unsupported language"})
        if lang == "hinglish":
            lang = "hi"

        if task == "asr":
            fmt = str(data.get("audioFormat", "wav")).lower()
            if fmt not in ALLOWED_AUDIO_FORMATS:
                return self._send_json(400, {"error": "Unsupported audio format"})
            rate = data.get("samplingRate", 16000)
            if not isinstance(rate, int) or rate not in (8000, 16000, 44100, 48000):
                rate = 16000
            payload = {
                "pipelineTasks": [{
                    "taskType": "asr",
                    "config": {
                        "language": {"sourceLanguage": lang},
                        "serviceId": SERVICE_IDS["asr"].get(lang, SERVICE_IDS["asr"]["hi"]),
                        "audioFormat": fmt,
                        "samplingRate": rate,
                    },
                }],
                "inputData": {"audio": [{"audioContent": str(data.get("audioBase64", ""))}]},
            }
        elif task == "tts":
            payload = {
                "pipelineTasks": [{
                    "taskType": "tts",
                    "config": {
                        "language": {"sourceLanguage": lang},
                        "serviceId": SERVICE_IDS["tts"].get(lang, SERVICE_IDS["tts"]["hi"]),
                        "gender": "female",
                        "samplingRate": 16000,
                    },
                }],
                "inputData": {"input": [{"source": str(data.get("text", ""))[:500]}]},
            }
        elif task == "translate":
            src = str(data.get("sourceLang", "en")).lower()
            if src not in {"mr", "hi", "en"}:
                return self._send_json(400, {"error": "Unsupported source language"})
            payload = {
                "pipelineTasks": [{
                    "taskType": "translation",
                    "config": {
                        "language": {"sourceLanguage": src, "targetLanguage": lang},
                        "serviceId": SERVICE_IDS["translation"],
                    },
                }],
                "inputData": {"input": [{"source": str(data.get("text", ""))[:500]}]},
            }
        else:
            return self._send_json(404, {"error": "Unknown Bhashini task"})

        try:
            req = urllib.request.Request(
                DHRUVA_URL,
                data=json.dumps(payload).encode("utf-8"),
                headers={
                    "Content-Type": "application/json",
                    "Accept": "*/*",
                    "Authorization": inference_key,
                },
                method="POST",
            )
            with urllib.request.urlopen(req, timeout=20) as resp:
                result = json.loads(resp.read().decode("utf-8"))
                return self._send_json(200, result)
        except urllib.error.HTTPError as err:
            return self._send_json(err.code, {"error": "Upstream Bhashini request failed", "fallback": True})
        except Exception:
            return self._send_json(502, {"error": "Bhashini service unreachable", "fallback": True})


if __name__ == "__main__":
    port = int(os.environ.get("PORT", "8000"))
    print(f"VyaparSaathi server running on http://127.0.0.1:{port}")
    ThreadingHTTPServer(("127.0.0.1", port), VyaparSaathiHandler).serve_forever()
