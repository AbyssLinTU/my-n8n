import argparse
import html
import json
import os
import sys
import time
import urllib.error
import urllib.request
import uuid
from pathlib import Path

HERE = Path(__file__).resolve().parent
ICON_DIR = HERE / "icons"
API = "https://api.miro.com/v2"

NODE_W, NODE_H = 300, 130
CELL_W, CELL_H = 380, 210
PAD, HEADER = 60, 60
ICON = 44
TEXT_X = 70
TEXT_W = 222
FRAME_GAP = 200
REQUEST_GAP = 0.2

KINDS = {
    "person": ("#FFF4D6", "#E0A800"),
    "system": ("#DDEBFF", "#1F5FBF"),
    "service": ("#E8F0FE", "#2F6DB5"),
    "front": ("#E0F6FA", "#117A8B"),
    "control": ("#F1E4F8", "#7D3C98"),
    "infra": ("#EEF2F5", "#4A5D6E"),
    "data": ("#DFF5E6", "#1E8449"),
    "external": ("#EFEFEF", "#5F6B6D"),
    "obs": ("#FFEFD9", "#B9770E"),
    "risk": ("#FDE2E1", "#C0392B"),
}

ICONS = {
    "user": '<circle cx="32" cy="20" r="11"/><path d="M12 56c0-11 9-19 20-19s20 8 20 19"/>',
    "browser": '<rect x="6" y="10" width="52" height="40" rx="4"/><path d="M6 20h52"/><circle cx="12" cy="15" r="1.5"/><circle cx="18" cy="15" r="1.5"/>',
    "server": '<rect x="10" y="8" width="44" height="18" rx="3"/><rect x="10" y="38" width="44" height="18" rx="3"/><path d="M18 17h.1M18 47h.1M32 26v12"/>',
    "database": '<ellipse cx="32" cy="14" rx="20" ry="7"/><path d="M12 14v36c0 4 9 7 20 7s20-3 20-7V14"/><path d="M12 32c0 4 9 7 20 7s20-3 20-7"/>',
    "cache": '<polygon points="36,6 16,36 31,36 27,58 49,26 33,26"/>',
    "storage": '<path d="M18 48h28a10 10 0 0 0 0-20 14 14 0 0 0-27 4 9 9 0 0 0-1 16z"/>',
    "globe": '<circle cx="32" cy="32" r="24"/><ellipse cx="32" cy="32" rx="10" ry="24"/><path d="M8 32h48"/>',
    "key": '<circle cx="22" cy="32" r="10"/><path d="M32 32h24M48 32v8M41 32v6"/>',
    "shield": '<path d="M32 6l22 8v16c0 14-10 24-22 28C20 54 10 44 10 30V14z"/><path d="M24 31l6 6 10-12"/>',
    "chart": '<path d="M10 54V10M10 54h44"/><path d="M20 46V32M32 46V22M44 46V36"/>',
    "logs": '<rect x="12" y="8" width="40" height="48" rx="3"/><path d="M20 22h24M20 32h24M20 42h16"/>',
    "container": '<path d="M8 22l24-12 24 12v20l-24 12-24-12z"/><path d="M8 22l24 12 24-12M32 34v20"/>',
    "mail": '<rect x="8" y="16" width="48" height="32" rx="3"/><polyline points="8,18 32,36 56,18"/>',
    "chat": '<path d="M8 12h48v30H26l-12 10v-10H8z"/>',
    "bot": '<rect x="14" y="20" width="36" height="28" rx="4"/><circle cx="25" cy="34" r="3"/><circle cx="39" cy="34" r="3"/><path d="M32 20V10"/>',
    "clock": '<circle cx="32" cy="32" r="24"/><polyline points="32,16 32,32 42,38"/>',
    "gauge": '<path d="M10 46a24 24 0 1 1 44 0"/><path d="M32 46l12-20"/>',
    "bolt": '<polyline points="36,6 14,36 30,36 26,58 50,26 34,26 40,6"/>',
    "branch": '<circle cx="16" cy="12" r="5"/><circle cx="16" cy="52" r="5"/><circle cx="48" cy="22" r="5"/><path d="M16 17v30M16 36c0-8 32-6 32-14"/>',
    "merge": '<path d="M12 12l20 20 20-20M32 32v22"/>',
    "bug": '<ellipse cx="32" cy="38" rx="14" ry="18"/><circle cx="32" cy="18" r="7"/><path d="M18 30H8M46 30h10M18 46H8M46 46h10"/>',
    "lock": '<rect x="14" y="28" width="36" height="28" rx="4"/><path d="M22 28v-8a10 10 0 0 1 20 0v8"/>',
    "code": '<path d="M22 18L8 32l14 14M42 18l14 14-14 14M36 12l-8 40"/>',
    "terminal": '<rect x="6" y="10" width="52" height="44" rx="3"/><polyline points="16,24 24,30 16,36"/><path d="M30 40h16"/>',
    "check": '<circle cx="32" cy="32" r="24"/><polyline points="20,33 28,41 44,24"/>',
}

L1 = [
    ("user", "End user\nbrowser", "user", "person", 0, 1),
    ("ops", "Operator\nGrafana dashboards", "chart", "person", 0, 3),
    ("sys", "My n8n CS\nworkflow automation platform", "server", "system", 2, 2),
    ("google", "Google OAuth 2.0\nsocial login", "key", "external", 4, 0),
    ("r2", "Cloudflare R2\nS3-compatible storage", "storage", "external", 4, 1),
    ("openai", "OpenAI API\nagent node (gpt-4o-mini)", "bot", "external", 4, 2),
    ("chat", "Slack / Discord / Telegram\nwebhooks and bot API", "chat", "external", 4, 3),
    ("http", "External HTTP APIs, SMTP\nhttp and email nodes", "globe", "external", 2, 4),
]
L1_E = [
    ("user", "sys", "HTTPS: UI and REST /api"),
    ("ops", "sys", "metrics and logs"),
    ("sys", "google", "OAuth login"),
    ("sys", "r2", "pg_dump backups"),
    ("sys", "openai", "LLM prompt"),
    ("sys", "chat", "notifications"),
    ("sys", "http", "HTTP requests, emails"),
]

L2 = [
    ("browser", "Browser", "browser", "person", 0, 1),
    ("front", "Frontend\nNext.js 14, React 18\n@xyflow/react, Zustand, React Query", "browser", "front", 1, 1),
    ("backend", "Backend API\n.NET 10, ASP.NET Core\nEF Core, Npgsql", "server", "service", 2, 1),
    ("pg", "PostgreSQL 16\nusers, workflows, executions, credentials", "database", "data", 3, 0),
    ("redis", "Redis 7\ncache-aside, rate limiting", "cache", "data", 3, 1),
    ("r2", "Cloudflare R2\nDB backups (S3 API)", "storage", "external", 3, 2),
    ("grafana", "Grafana\n:3001 dashboards", "chart", "obs", 1, 3),
    ("prom", "Prometheus\nscrapes /metrics", "chart", "obs", 2, 3),
    ("loki", "Loki 3.0\nlog storage", "logs", "obs", 3, 3),
    ("promtail", "Promtail 3.0\ncontainer stdout / stderr", "logs", "obs", 4, 3),
    ("docker", "Docker socket\n/var/run/docker.sock (rw)", "container", "risk", 4, 4),
]
L2_E = [
    ("browser", "front", "HTTPS :3000"),
    ("front", "backend", "REST /api, JWT cookie"),
    ("backend", "pg", "EF Core SQL"),
    ("backend", "redis", "cache, rate limit"),
    ("backend", "r2", "pg_dump .gz upload"),
    ("prom", "backend", "scrape /metrics"),
    ("grafana", "prom", "PromQL"),
    ("grafana", "loki", "LogQL"),
    ("promtail", "loki", "push logs"),
    ("promtail", "docker", "discover containers"),
]

L3 = [
    ("err", "ErrorHandlerMiddleware\nJSON error responses", "shield", "control", 0, 0),
    ("met", "CustomMetricsMiddleware\nrequest duration, status", "chart", "obs", 1, 0),
    ("jwt", "JwtDecodeMiddleware\nparses access token", "key", "control", 2, 0),
    ("rl", "RateLimiterMiddleware\n100 req / 60 s, Redis INCR", "gauge", "control", 3, 0),
    ("auth", "AuthController\n/api/auth", "key", "system", 0, 1),
    ("users", "UsersController\n/api/users", "user", "system", 1, 1),
    ("wf", "WorkflowsController\n/api/workflows", "branch", "system", 2, 1),
    ("cred", "CredentialsController\n/api/credentials", "lock", "system", 3, 1),
    ("exe", "ExecutionsController\n/api/executions, run-node", "bolt", "system", 4, 1),
    ("authS", "AuthService\nBCrypt, JWT, Google OAuth", "key", "service", 0, 2),
    ("userS", "UserService\nprofile update, delete", "user", "service", 1, 2),
    ("wfS", "WorkflowService\nCRUD + Redis cache", "branch", "service", 2, 2),
    ("credS", "CredentialsService\nCRUD + Redis cache", "lock", "service", 3, 2),
    ("exS", "ExecutionService\nstatus tracking + cache", "clock", "service", 4, 2),
    ("nodeS", "NodeExecutionService\nswitch over node categories", "code", "service", 5, 2),
    ("db", "AppDbContext\nEF Core, Npgsql", "database", "infra", 1, 3),
    ("redisS", "RedisService\nStackExchange.Redis", "cache", "infra", 2, 3),
    ("tok", "TokenHelper\nHS256, access 15 min, refresh 7 d", "key", "infra", 3, 3),
    ("cfg", "ConfigHelper\nenv parsing, S3 client", "terminal", "infra", 4, 3),
    ("backup", "BackupService\npg_dump, gzip, R2 on shutdown", "storage", "infra", 5, 3),
    ("google", "Google OAuth 2.0\ntoken and userinfo", "globe", "external", 0, 4),
    ("pg", "PostgreSQL 16", "database", "data", 1, 4),
    ("redis", "Redis 7", "cache", "data", 2, 4),
    ("ext", "External services\nOpenAI, webhooks, SMTP, HTTP", "globe", "external", 4, 4),
    ("r2", "Cloudflare R2", "storage", "external", 5, 4),
]
L3_E = [
    ("err", "met", "pipeline"),
    ("met", "jwt", ""),
    ("jwt", "rl", ""),
    ("rl", "wf", "routes"),
    ("auth", "authS", ""),
    ("users", "userS", ""),
    ("wf", "wfS", ""),
    ("cred", "credS", ""),
    ("exe", "exS", ""),
    ("exe", "nodeS", "run-node"),
    ("authS", "db", "users, refresh tokens"),
    ("authS", "tok", "issue JWT"),
    ("authS", "google", "OAuth code exchange"),
    ("userS", "db", ""),
    ("wfS", "db", ""),
    ("wfS", "redisS", "cache"),
    ("credS", "db", ""),
    ("credS", "redisS", "cache"),
    ("exS", "db", ""),
    ("exS", "redisS", "cache"),
    ("db", "pg", "SQL"),
    ("redisS", "redis", "GET, SET, DEL"),
    ("nodeS", "ext", "HTTP, webhooks, LLM"),
    ("nodeS", "pg", "postgres node"),
    ("backup", "r2", "backup upload"),
]

L4 = [
    ("ui", "Canvas\nNext.js, @xyflow/react, Test button", "browser", "front", 0, 0),
    ("store", "executeWorkflow()\nbuilds execution payload", "code", "front", 1, 0),
    ("create", "POST /api/executions\nstatus QUEUED", "bolt", "system", 2, 0),
    ("runNode", "POST /api/executions/run-node\none call per node", "bolt", "system", 3, 0),
    ("cat1", "trigger, router\nequals, gt, lt, contains", "branch", "service", 0, 1),
    ("cat2", "transform, merge, delay\naggregator, wait", "merge", "service", 1, 1),
    ("cat3", "crypto\nSHA256, HMAC, base64, UUID", "lock", "service", 2, 1),
    ("step", "NodeExecutionService\nExecuteStepAsync, switch(category)", "code", "service", 3, 1),
    ("cat4", "agent, ai\nOpenAI chat completions", "bot", "external", 4, 1),
    ("cat5", "http (default)\nany URL, method, bearer token", "globe", "external", 5, 1),
    ("autosave", "Autosave\nPUT /api/workflows/{id}, 1.2 s debounce", "clock", "front", 0, 2),
    ("cat6", "slack, discord, telegram, email\nwebhooks, SMTP", "chat", "external", 1, 2),
    ("cat7", "postgres\nraw SQL, 5 s command timeout", "database", "risk", 2, 2),
    ("result", "Response {status, result}\nnode output into InputContext", "chart", "front", 4, 2),
    ("update", "PUT /api/executions/{id}\nSUCCESS or FAILED", "clock", "system", 5, 2),
]
L4_E = [
    ("ui", "store", "Test click"),
    ("store", "create", "create run"),
    ("create", "runNode", "per node"),
    ("runNode", "step", "dispatch"),
    ("step", "cat1", ""),
    ("step", "cat2", ""),
    ("step", "cat3", ""),
    ("step", "cat4", ""),
    ("step", "cat5", ""),
    ("step", "cat6", ""),
    ("step", "cat7", ""),
    ("step", "result", "result"),
    ("result", "update", "status"),
    ("ui", "autosave", "debounced save"),
]

DATA = [
    ("user", "User\nid, email\npassword (BCrypt hash), name, role", "user", "data", 1, 1),
    ("rt", "RefreshToken\nuserId, token\n7 day lifetime", "key", "data", 0, 1),
    ("wf", "Workflow\nuserId, title\ncontent (jsonb)", "branch", "data", 2, 0),
    ("cr", "Credential\nuserId, name\ncontent (jsonb, plaintext)", "lock", "risk", 2, 2),
    ("ex", "Execution\nuserId, workflowId\nstatus, usedByTime", "clock", "data", 3, 1),
]
DATA_E = [
    ("user", "rt", "1 : N"),
    ("user", "wf", "owns, 1 : N"),
    ("user", "cr", "owns, 1 : N"),
    ("user", "ex", "1 : N"),
    ("wf", "ex", "1 : N"),
]

SEC = [
    ("c1", "Auth controls\nBCrypt cost 10, JWT 15 min / 7 d\nhttpOnly, Secure, SameSite=Lax", "key", "control", 0, 0),
    ("c2", "Ownership filter\nUserId == caller on DB reads", "lock", "control", 1, 0),
    ("c3", "Rate limit\n100 req / 60 s per user or IP", "gauge", "control", 2, 0),
    ("c4", "CORS\nCLIENT_URL origin only", "shield", "control", 3, 0),
    ("c5", "Container hardening\nnon-root, diagnostics off\nports bound 127.0.0.1", "container", "control", 4, 0),
    ("r5", "R5 MEDIUM\nDocker socket mounted rw\ninto promtail", "bug", "risk", 5, 0),
    ("attacker", "Attacker\nany authenticated user", "bug", "risk", 0, 1),
    ("front", "Next.js frontend\nmiddleware checks cookie presence only", "browser", "front", 1, 1),
    ("api", "Backend API\n.NET 10, RequireAuth on controllers", "server", "system", 2, 1),
    ("r8", "R8 LOW\n/metrics unauthenticated on API port", "bug", "risk", 3, 1),
    ("pg", "PostgreSQL 16\nusers, workflows, credentials", "database", "data", 4, 1),
    ("redis", "Redis 7\nkeys workflow:{id}, credential:{id}", "cache", "data", 5, 1),
    ("browser", "User browser", "user", "person", 0, 2),
    ("r1", "R1 CRITICAL\npostgres node runs raw SQL\non app DB, DDL and DML", "bug", "risk", 1, 2),
    ("r2", "R2 HIGH\nhttp node SSRF, no URL allowlist", "bug", "risk", 2, 2),
    ("ext", "External targets\nOpenAI, webhooks, any host", "globe", "external", 3, 2),
    ("r7", "R7 LOW\npg_dump via /bin/sh -c\nstring interpolation", "terminal", "risk", 4, 2),
    ("r3", "R3 HIGH\ncredentials jsonb, no encryption at rest", "bug", "risk", 5, 2),
    ("r4", "R4 HIGH\nIDOR: Redis cache read before owner check", "bug", "risk", 1, 3),
    ("r6", "R6 MEDIUM\nhardcoded fallbacks: JWT secret\naccess_secret, postgres:postgres", "bug", "risk", 2, 3),
    ("google", "Google OAuth 2.0", "key", "external", 3, 3),
]
SEC_E = [
    ("browser", "front", "HTTPS, httpOnly cookie"),
    ("front", "api", "REST, Bearer token"),
    ("attacker", "api", "probes API"),
    ("api", "pg", "EF Core"),
    ("api", "redis", "cache"),
    ("r1", "pg", "raw SQL"),
    ("r2", "ext", "outbound request"),
    ("r4", "redis", "cache read"),
    ("r8", "api", "unauth GET /metrics"),
    ("r3", "pg", "stored in"),
    ("r6", "api", "signing key"),
    ("api", "google", "OAuth"),
]

DIAGRAMS = [
    {"title": "L1 - System context", "nodes": L1, "edges": L1_E},
    {"title": "L2 - Containers (docker-compose)", "nodes": L2, "edges": L2_E},
    {"title": "L3 - Backend components", "nodes": L3, "edges": L3_E},
    {"title": "L4 - Workflow execution flow", "nodes": L4, "edges": L4_E},
    {"title": "L4 - Data model", "nodes": DATA, "edges": DATA_E},
    {"title": "Security - threats and controls", "nodes": SEC, "edges": SEC_E},
]


def validate():
    errors = []
    for d in DIAGRAMS:
        ids = [n[0] for n in d["nodes"]]
        if len(ids) != len(set(ids)):
            errors.append(f"{d['title']}: duplicate node ids")
        cells = [(n[4], n[5]) for n in d["nodes"]]
        if len(cells) != len(set(cells)):
            errors.append(f"{d['title']}: two nodes share a grid cell")
        for n in d["nodes"]:
            if n[2] not in ICONS:
                errors.append(f"{d['title']}: unknown icon {n[2]}")
            if n[3] not in KINDS:
                errors.append(f"{d['title']}: unknown kind {n[3]}")
        for src, dst, _ in d["edges"]:
            if src not in ids or dst not in ids:
                errors.append(f"{d['title']}: edge {src}->{dst} references unknown node")
    if errors:
        raise SystemExit("\n".join(errors))


def frame_dims():
    width = height = 0
    for d in DIAGRAMS:
        cols = max(n[4] for n in d["nodes"]) + 1
        rows = max(n[5] for n in d["nodes"]) + 1
        width = max(width, 2 * PAD + (cols - 1) * CELL_W + NODE_W)
        height = max(height, HEADER + 2 * PAD + (rows - 1) * CELL_H + NODE_H)
    return width, height


def write_icons():
    ICON_DIR.mkdir(parents=True, exist_ok=True)
    for name, body in ICONS.items():
        svg = (
            '<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 64 64" '
            'fill="none" stroke="#1d1d1d" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">'
            f"{body}</svg>"
        )
        (ICON_DIR / f"{name}.svg").write_text(svg, encoding="utf-8")


def label_html(label):
    lines = label.split("\n")
    parts = [f"<p><strong>{html.escape(lines[0])}</strong></p>"]
    parts += [f"<p>{html.escape(line)}</p>" for line in lines[1:]]
    return "".join(parts)


class Miro:
    def __init__(self, token, dry_run):
        self.token = token
        self.dry_run = dry_run
        self.counter = 0
        self.calls = {}

    def _record(self, method, path):
        key = f"{method} {path.split('/')[-1] if path.count('/') > 2 else path}"
        self.calls[key] = self.calls.get(key, 0) + 1

    def request(self, method, path, body=None, raw=None, content_type="application/json"):
        self.counter += 1
        if self.dry_run:
            self._record(method, path)
            return {"id": f"dry-{self.counter}", "viewLink": "dry-run"}
        data = raw if raw is not None else (json.dumps(body).encode() if body is not None else None)
        headers = {
            "Authorization": f"Bearer {self.token}",
            "Accept": "application/json",
            "Content-Type": content_type,
        }
        for _ in range(6):
            time.sleep(REQUEST_GAP)
            req = urllib.request.Request(API + path, data=data, method=method, headers=headers)
            try:
                with urllib.request.urlopen(req, timeout=60) as resp:
                    payload = resp.read()
                    return json.loads(payload) if payload else {}
            except urllib.error.HTTPError as err:
                if err.code == 429:
                    time.sleep(float(err.headers.get("Retry-After", "2")))
                    continue
                detail = err.read().decode(errors="replace")
                raise RuntimeError(f"{method} {path} -> HTTP {err.code}: {detail}") from err
        raise RuntimeError(f"{method} {path}: rate limit retries exhausted")

    def upload_svg(self, board_id, file_path, fields):
        boundary = uuid.uuid4().hex
        body = b""
        for key, value in fields.items():
            body += (
                f"--{boundary}\r\nContent-Disposition: form-data; name=\"{key}\"\r\n\r\n{value}\r\n"
            ).encode()
        body += (
            f"--{boundary}\r\nContent-Disposition: form-data; name=\"resource\"; "
            f"filename=\"{file_path.name}\"\r\nContent-Type: image/svg+xml\r\n\r\n"
        ).encode() + file_path.read_bytes() + b"\r\n"
        body += f"--{boundary}--\r\n".encode()
        return self.request(
            "POST",
            f"/boards/{board_id}/images",
            raw=body,
            content_type=f"multipart/form-data; boundary={boundary}",
        )


def publish_diagram(client, board_id, diagram, origin_x, origin_y, width, height):
    frame = client.request(
        "POST",
        f"/boards/{board_id}/frames",
        {
            "data": {"title": diagram["title"], "format": "custom"},
            "position": {"x": origin_x + width / 2, "y": origin_y + height / 2, "origin": "center"},
            "geometry": {"width": width, "height": height},
        },
    )
    frame_id = frame["id"]
    parent = {"id": frame_id}

    def rel(x, y):
        return {"x": x - width / 2, "y": y - height / 2, "origin": "center"}

    shape_ids = {}
    for node_id, label, icon, kind, col, row in diagram["nodes"]:
        left = PAD + col * CELL_W
        top = HEADER + PAD + row * CELL_H
        fill, border = KINDS[kind]

        rect = client.request(
            "POST",
            f"/boards/{board_id}/shapes",
            {
                "data": {"shape": "round_rectangle"},
                "style": {"fillColor": fill, "borderColor": border, "borderWidth": "2"},
                "position": rel(left + NODE_W / 2, top + NODE_H / 2),
                "geometry": {"width": NODE_W, "height": NODE_H},
                "parent": parent,
            },
        )
        shape_ids[node_id] = rect["id"]

        client.upload_svg(
            board_id,
            ICON_DIR / f"{icon}.svg",
            {
                "data": json.dumps({"title": icon}),
                "position": json.dumps(rel(left + 12 + ICON / 2, top + NODE_H / 2)),
                "geometry": json.dumps({"width": ICON, "height": ICON}),
                "parent": json.dumps(parent),
            },
        )

        client.request(
            "POST",
            f"/boards/{board_id}/texts",
            {
                "data": {"content": label_html(label)},
                "style": {"fontSize": "12", "textAlign": "left", "color": "#1a1a1a"},
                "position": rel(left + TEXT_X + TEXT_W / 2, top + NODE_H / 2),
                "geometry": {"width": TEXT_W},
                "parent": parent,
            },
        )

    for src, dst, label in diagram["edges"]:
        body = {
            "startItem": {"id": shape_ids[src]},
            "endItem": {"id": shape_ids[dst]},
            "shape": "curved",
            "style": {"strokeColor": "#4D4D4D", "strokeWidth": "2", "endStrokeCap": "stealth"},
        }
        if label:
            body["captions"] = [{"content": html.escape(label), "position": "50%"}]
        client.request("POST", f"/boards/{board_id}/connectors", body)


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--board-name", default="my-n8n-cs architecture")
    parser.add_argument("--board-id")
    parser.add_argument("--dry-run", action="store_true")
    args = parser.parse_args()

    validate()
    write_icons()

    token = os.environ.get("MIRO_TOKEN", "")
    if not args.dry_run and not token:
        sys.exit("MIRO_TOKEN is not set")

    client = Miro(token, args.dry_run)
    if args.dry_run:
        board_id = "dry-board"
    elif args.board_id:
        board_id = args.board_id
    else:
        board = client.request("POST", "/boards", {"name": args.board_name})
        board_id = board["id"]
        print(f"Board created: {board.get('viewLink', '')}")

    width, height = frame_dims()
    for index, diagram in enumerate(DIAGRAMS):
        origin_x = (index % 2) * (width + FRAME_GAP)
        origin_y = (index // 2) * (height + FRAME_GAP)
        publish_diagram(client, board_id, diagram, origin_x, origin_y, width, height)
        print(f"Done: {diagram['title']}")

    if args.dry_run:
        for key, count in sorted(client.calls.items()):
            print(f"{count:4d}  {key}")
        print(f"Total API calls: {sum(client.calls.values())}")


if __name__ == "__main__":
    main()
