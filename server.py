#!/usr/bin/env python3
"""Lightweight local server & Bhashini API proxy for VyaparSaathi AI.
Zero external dependencies (Python 3 stdlib only).
Reads BHASHINI_USER_ID, BHASHINI_ULCA_KEY, BHASHINI_INFERENCE_KEY from env or request headers.
"""
import json
import os
import urllib.parse
import urllib.request
import urllib.error
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer

DHRUVA_URL = "https://dhruva-api.bhashini.gov.in/services/inference/pipeline"
ULCA_CONFIG_URL = "https://meity-auth.ulcacontrib.org/ulca/apis/v0/model/getModelsPipeline"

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


class VyaparSaathiHandler(SimpleHTTPRequestHandler):
    def _send_json(self, code, payload):
        body = json.dumps(payload).encode("utf-8")
        self.send_response(code)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.send_header("Access-Control-Allow-Origin", "*")
        self.end_headers()
        self.wfile.write(body)

    def _get_keys(self):
        return {
            "user_id": self.headers.get("X-Bhashini-User-Id") or os.environ.get("BHASHINI_USER_ID", ""),
            "ulca_key": self.headers.get("X-Bhashini-Ulca-Key") or os.environ.get("BHASHINI_ULCA_KEY", ""),
            "inference_key": self.headers.get("X-Bhashini-Inference-Key") or os.environ.get("BHASHINI_INFERENCE_KEY", ""),
        }

    def do_OPTIONS(self):
        self.send_response(204)
        self.send_header("Access-Control-Allow-Origin", "*")
        self.send_header("Access-Control-Allow-Headers", "Content-Type, X-Bhashini-User-Id, X-Bhashini-Ulca-Key, X-Bhashini-Inference-Key")
        self.send_header("Access-Control-Allow-Methods", "GET, POST, OPTIONS")
        self.end_headers()

    def do_GET(self):
        if self.path == "/api/bhashini/status":
            keys = self._get_keys()
            configured = bool(keys["inference_key"] or (keys["user_id"] and keys["ulca_key"]))
            return self._send_json(200, {"configured": configured, "provider": "Bhashini Dhruva ULCA"})
        return super().do_GET()

    def do_POST(self):
        if self.path == "/api/tts":
            length = int(self.headers.get("Content-Length", "0"))
            raw = self.rfile.read(length) if length > 0 else b"{}"
            try:
                data = json.loads(raw.decode("utf-8"))
            except Exception:
                return self._send_json(400, {"error": "Invalid JSON"})
            text = (data.get("text") or "").strip()[:300]
            lang = data.get("lang", "mr")
            tl = {"mr": "mr", "hi": "hi", "hinglish": "hi", "en": "en"}.get(lang, "hi")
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
                self.send_header("Access-Control-Allow-Origin", "*")
                self.end_headers()
                self.wfile.write(audio)
                return
            except Exception as exc:
                return self._send_json(502, {"error": str(exc)})

        if not self.path.startswith("/api/bhashini/"):
            return self._send_json(404, {"error": "Not found"})

        length = int(self.headers.get("Content-Length", "0"))
        raw = self.rfile.read(length) if length > 0 else b"{}"
        try:
            data = json.loads(raw.decode("utf-8"))
        except Exception:
            return self._send_json(400, {"error": "Invalid JSON body"})

        keys = self._get_keys()
        inference_key = keys["inference_key"]
        if not inference_key and not (keys["user_id"] and keys["ulca_key"]):
            return self._send_json(400, {"error": "Bhashini API key not configured", "fallback": True})

        task = self.path.split("/")[-1]
        lang = data.get("lang", "mr")
        if lang == "hinglish":
            lang = "hi"

        if task == "asr":
            payload = {
                "pipelineTasks": [{
                    "taskType": "asr",
                    "config": {
                        "language": {"sourceLanguage": lang},
                        "serviceId": SERVICE_IDS["asr"].get(lang, SERVICE_IDS["asr"]["hi"]),
                        "audioFormat": data.get("audioFormat", "wav"),
                        "samplingRate": data.get("samplingRate", 16000),
                    },
                }],
                "inputData": {"audio": [{"audioContent": data.get("audioBase64", "")}]},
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
                "inputData": {"input": [{"source": data.get("text", "")}]},
            }
        elif task == "translate":
            payload = {
                "pipelineTasks": [{
                    "taskType": "translation",
                    "config": {
                        "language": {
                            "sourceLanguage": data.get("sourceLang", "en"),
                            "targetLanguage": lang,
                        },
                        "serviceId": SERVICE_IDS["translation"],
                    },
                }],
                "inputData": {"input": [{"source": data.get("text", "")}]},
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
            detail = err.read().decode("utf-8", errors="ignore")
            return self._send_json(err.code, {"error": "Bhashini API error", "detail": detail, "fallback": True})
        except Exception as exc:
            return self._send_json(502, {"error": str(exc), "fallback": True})


if __name__ == "__main__":
    port = int(os.environ.get("PORT", "8000"))
    print(f"VyaparSaathi server running on http://127.0.0.1:{port}")
    ThreadingHTTPServer(("127.0.0.1", port), VyaparSaathiHandler).serve_forever()
