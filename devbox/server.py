#!/usr/bin/env python3
"""NotebookLM API for the devbox. Serves the routes the notebooklm-proxy edge function forwards."""
import base64
import hmac
import json
import os
import subprocess
import tempfile
import urllib.request
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import parse_qs, urlsplit

SUPABASE_URL = os.environ["SUPABASE_URL"].rstrip("/")
SERVICE_KEY = os.environ["SUPABASE_SERVICE_ROLE_KEY"]
SERVER_TOKEN = os.environ["NOTEBOOKLM_SERVER_TOKEN"]
USER_ID = os.environ["NOTEBOOK_USER_ID"]
PORT = int(os.environ.get("PORT", "8790"))

ARTIFACT_TYPES = {"audio", "video", "slide-deck", "mind-map", "report", "flashcards", "quiz", "infographic"}
# Options each artifact type accepts, mapped from request body keys to CLI flags.
ARTIFACT_OPTIONS = {
    "audio": [("format", "--format"), ("length", "--length"), ("language", "--language")],
    "slide-deck": [("format", "--format"), ("length", "--length"), ("language", "--language")],
    "video": [("format", "--format"), ("style", "--style"), ("style_prompt", "--style-prompt"), ("language", "--language")],
    "mind-map": [("kind", "--kind"), ("instructions", "--instructions"), ("language", "--language")],
    "report": [("format", "--format"), ("append", "--append"), ("language", "--language")],
    "flashcards": [("quantity", "--quantity"), ("difficulty", "--difficulty")],
    "quiz": [("quantity", "--quantity"), ("difficulty", "--difficulty")],
    "infographic": [("orientation", "--orientation"), ("detail", "--detail"), ("style", "--style"), ("language", "--language")],
}
# mind-map has no positional prompt, no --no-wait, and blocks until it finishes.
MIND_MAP_TIMEOUT = 300
MAX_DOWNLOAD_BYTES = 20 * 1024 * 1024


def read_session():
    body = json.dumps({"secret_name": f"notebooklm_session_{USER_ID}"}).encode()
    req = urllib.request.Request(
        f"{SUPABASE_URL}/rest/v1/rpc/vault_read_secret_by_name",
        data=body,
        method="POST",
        headers={
            "apikey": SERVICE_KEY,
            "Authorization": f"Bearer {SERVICE_KEY}",
            "Content-Type": "application/json",
        },
    )
    with urllib.request.urlopen(req, timeout=10) as resp:
        value = json.loads(resp.read().decode())
    if not isinstance(value, str) or not value.strip():
        raise RuntimeError("No NotebookLM session in Vault. Connect again from the login page.")
    return value


def run_cli(args, session_json, timeout=55):
    with tempfile.TemporaryDirectory(prefix="nlm-") as tmp:
        storage = Path(tmp) / "storage_state.json"
        data = json.loads(session_json)
        if isinstance(data, list):
            data = {"cookies": data, "origins": []}
        storage.write_text(json.dumps(data), encoding="utf-8")
        os.chmod(storage, 0o600)
        # Some CLI subcommands (e.g. download) ignore --storage and read the
        # default profile under $HOME, so give the subprocess its own HOME with
        # the same session written to that default location.
        fake_home = Path(tmp) / "home"
        profile = fake_home / ".notebooklm" / "profiles" / "default"
        profile.mkdir(parents=True, exist_ok=True)
        default_storage = profile / "storage_state.json"
        default_storage.write_text(json.dumps(data), encoding="utf-8")
        os.chmod(default_storage, 0o600)
        proc = subprocess.run(
            ["notebooklm", "--storage", str(storage), *args],
            capture_output=True,
            text=True,
            timeout=timeout,
            env={**os.environ, "NO_COLOR": "1", "HOME": str(fake_home)},
        )
    if proc.returncode != 0:
        message = proc.stderr.strip() or proc.stdout.strip() or f"notebooklm exited {proc.returncode}"
        raise RuntimeError(message[-4000:])
    out = proc.stdout.strip()
    if not out:
        return {"ok": True}
    try:
        return json.loads(out)
    except json.JSONDecodeError:
        return {"output": out}


def normalize_list(data):
    if isinstance(data, list):
        return data
    if isinstance(data, dict) and isinstance(data.get("notebooks"), list):
        return data["notebooks"]
    return []



def normalize_detail(meta):
    nb = meta.get("notebook", meta) if isinstance(meta, dict) else {}
    sources = meta.get("sources", []) if isinstance(meta, dict) else []
    if not isinstance(sources, list):
        sources = []
    return {
        "notebook": {
            "id": nb.get("id"),
            "title": nb.get("title", ""),
            "description": nb.get("description"),
            "created_at": nb.get("created_at", ""),
            "updated_at": nb.get("updated_at") or nb.get("modified_at") or "",
        },
        "sources": [
            {
                "id": s.get("id"),
                "kind": s.get("kind") or s.get("type") or "",
                "title": s.get("title", ""),
                "reference": s.get("url") or s.get("reference"),
                "char_count": s.get("char_count") or 0,
            }
            for s in sources if isinstance(s, dict)
        ],
        "raw": meta,
    }


def normalize_sources(data):
    items = data.get("sources", []) if isinstance(data, dict) else data
    return {"sources": items if isinstance(items, list) else [], "raw": data}


class Handler(BaseHTTPRequestHandler):
    def _send(self, status, body):
        data = json.dumps(body).encode()
        self.send_response(status)
        self.send_header("Content-Type", "application/json")
        self.send_header("Content-Length", str(len(data)))
        self.end_headers()
        self.wfile.write(data)

    def _authorized(self):
        header = self.headers.get("Authorization", "")
        return header.startswith("Bearer ") and hmac.compare_digest(header[7:].strip(), SERVER_TOKEN)

    def _body(self):
        length = int(self.headers.get("Content-Length") or 0)
        raw = self.rfile.read(length) if length else b"{}"
        return json.loads(raw or b"{}")

    def do_GET(self):
        self._route("GET")

    def do_POST(self):
        self._route("POST")

    def do_DELETE(self):
        self._route("DELETE")

    def _route(self, method):
        path = self.path.split("?", 1)[0].rstrip("/")
        if method == "GET" and path == "/healthz":
            return self._send(200, {"ok": True})
        if not self._authorized():
            return self._send(401, {"error": "unauthorized"})

        parts = [p for p in path.split("/") if p]
        if parts[:2] != ["v1", "notebooks"]:
            return self._send(404, {"error": "not found"})

        try:
            if len(parts) == 2 and method == "GET":
                data = run_cli(["list", "--json"], read_session())
                return self._send(200, {"notebooks": normalize_list(data)})

            if len(parts) == 2 and method == "POST":
                title = str(self._body().get("title", "")).strip()[:200]
                if not title:
                    return self._send(400, {"error": "title is required"})
                return self._send(200, run_cli(["create", title, "--json"], read_session()))

            if len(parts) == 3 and method == "GET":
                meta = run_cli(["metadata", "-n", parts[2], "--json"], read_session())
                listed = run_cli(["source", "list", "-n", parts[2], "--json"], read_session())
                detail = normalize_detail(meta)
                detail.pop("raw", None)
                detail["sources"] = [
                    {
                        "id": s.get("id"),
                        "kind": s.get("type") or s.get("kind") or "",
                        "title": s.get("title", ""),
                        "reference": s.get("url"),
                        "char_count": 0,
                    }
                    for s in normalize_sources(listed)["sources"]
                    if isinstance(s, dict) and s.get("id")
                ]
                return self._send(200, detail)

            if len(parts) == 3 and method == "DELETE":
                return self._send(200, run_cli(["delete", "-n", parts[2], "-y", "--json"], read_session()))

            if len(parts) == 4 and parts[3] == "chat" and method == "POST":
                question = str(self._body().get("question", "")).strip()
                if not question:
                    return self._send(400, {"error": "question is required"})
                return self._send(200, run_cli(["ask", "-n", parts[2], question, "--json"], read_session(), timeout=120))

            if len(parts) == 4 and parts[3] == "suggested-prompts" and method == "GET":
                return self._send(200, run_cli(["suggest-prompts", "-n", parts[2], "--json"], read_session(), timeout=120))

            if len(parts) == 5 and parts[3] == "chat" and parts[4] == "configure":
                return self._send(501, {"error": "chat configure is not implemented on the devbox yet"})

            if len(parts) == 4 and parts[3] == "sources" and method == "GET":
                data = run_cli(["source", "list", "-n", parts[2], "--json"], read_session())
                return self._send(200, normalize_sources(data))

            if len(parts) == 5 and parts[3] == "sources" and parts[4] in ("url", "text") and method == "POST":
                body = self._body()
                content = str(body.get(parts[4], "")).strip()
                if not content:
                    return self._send(400, {"error": parts[4] + " is required"})
                args = ["source", "add", "-n", parts[2], content, "--type", parts[4]]
                title = str(body.get("title", "")).strip()[:200]
                if title:
                    args += ["--title", title]
                return self._send(200, run_cli(args, read_session(), timeout=120))

            if len(parts) == 6 and parts[3] == "sources" and parts[5] == "content" and method == "GET":
                return self._send(200, run_cli(["source", "fulltext", "-n", parts[2], parts[4], "--json"], read_session()))

            if len(parts) == 5 and parts[3] == "sources":
                return self._send(405, {"error": "source edits are not implemented on the devbox yet"})

            if len(parts) == 4 and parts[3] == "artifacts" and method == "GET":
                return self._send(200, run_cli(["artifact", "list", "-n", parts[2], "--json"], read_session()))

            if len(parts) == 5 and parts[3] == "artifacts" and method == "POST":
                kind = parts[4]
                if kind not in ARTIFACT_TYPES:
                    return self._send(400, {"error": "unsupported artifact type: " + kind})
                body = self._body()
                prompt = str(body.get("prompt", "")).strip()[:4000]
                if prompt.startswith("-"):
                    return self._send(400, {"error": "prompt cannot start with -"})
                if kind == "mind-map":
                    # The prompt steers the mind map via --instructions, not a positional argument.
                    if prompt and not str(body.get("instructions", "")).strip():
                        body["instructions"] = prompt
                    prompt = ""
                args = ["generate", kind]
                if prompt:
                    args.append(prompt)
                args += ["-n", parts[2]]
                if kind != "mind-map":
                    args.append("--no-wait")
                args.append("--json")
                for key, flag in ARTIFACT_OPTIONS.get(kind, []):
                    value = str(body.get(key, "")).strip()
                    if value:
                        args += [flag, value]
                sources = body.get("sources", [])
                if isinstance(sources, list):
                    for source_id in sources[:50]:
                        args += ["-s", str(source_id)]
                timeout = MIND_MAP_TIMEOUT if kind == "mind-map" else 120
                return self._send(200, run_cli(args, read_session(), timeout=timeout))

            if len(parts) == 5 and parts[3] == "artifacts" and method == "GET":
                # A wait that runs out of time means the job is still generating, not failed.
                try:
                    status = run_cli(["artifact", "wait", parts[4], "-n", parts[2], "--timeout", "5", "--json"], read_session(), timeout=60)
                except RuntimeError as exc:
                    if "Timed out" in str(exc):
                        return self._send(200, {"artifactId": parts[4], "status": "pending"})
                    raise
                if isinstance(status, dict) and status.get("status") == "timeout":
                    return self._send(200, {"artifactId": parts[4], "status": "pending"})
                return self._send(200, status)

            if len(parts) == 6 and parts[3] == "artifacts" and parts[5] == "download" and method == "GET":
                kind = (parse_qs(urlsplit(self.path).query).get("type") or [""])[0]
                if kind not in ARTIFACT_TYPES:
                    return self._send(400, {"error": "type query parameter must be a supported artifact type"})
                with tempfile.TemporaryDirectory(prefix="nlm-dl-") as tmp:
                    target = Path(tmp) / "artifact.bin"
                    run_cli(["download", kind, str(target), "-n", parts[2], "-a", parts[4], "--force"], read_session(), timeout=300)
                    if not target.exists():
                        return self._send(502, {"error": "download produced no file"})
                    size = target.stat().st_size
                    if size > MAX_DOWNLOAD_BYTES:
                        return self._send(413, {"error": "artifact is larger than the 20 MB limit"})
                    encoded = base64.b64encode(target.read_bytes()).decode()
                return self._send(200, {"artifactId": parts[4], "type": kind, "size": size, "contentBase64": encoded})

            return self._send(404, {"error": "not found"})
        except Exception as exc:
            return self._send(502, {"error": str(exc)})

    def log_message(self, fmt, *args):
        print(f"{self.address_string()} {fmt % args}", flush=True)


if __name__ == "__main__":
    print(f"notebook-api listening on :{PORT}", flush=True)
    ThreadingHTTPServer(("0.0.0.0", PORT), Handler).serve_forever()
