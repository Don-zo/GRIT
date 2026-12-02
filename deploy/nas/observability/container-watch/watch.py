"""Observe Docker locally. Only service names and alarm flags leave the process."""
import http.client
import json
import re
import socket
import time
import urllib.parse
import urllib.request
from collections import deque
from pathlib import Path

FIXED = ("grit-backend-gateway", "grit-postgres", "grit-redis", "grit-livekit")


class Docker(http.client.HTTPConnection):
    def connect(self):
        self.sock = socket.socket(socket.AF_UNIX)
        self.sock.settimeout(5)
        self.sock.connect("/var/run/docker.sock")


def get(path):
    client = Docker("localhost")
    try:
        client.request("GET", path)
        response = client.getresponse()
        if response.status == 404 and path.startswith("/containers/"):
            return None
        if response.status != 200:
            raise OSError("Docker returned " + str(response.status))
        return response.read()
    finally:
        client.close()


def backend():
    route = Path("/routes/active.conf").read_text()
    match = re.search(r"server backend-(blue|green):8080;", route)
    if not match:
        raise ValueError("unrecognized backend route")
    return "grit-backend-" + match[1]


class Service:
    def __init__(self):
        self.down_since = None
        self.container = None
        self.restarts = deque()
        self.count = 0
        self.oom_at = None

    def update(self, info, now):
        state = info.get("State", {})
        running = state.get("Running") and not state.get("Restarting")
        if running:
            self.down_since = None
        elif self.down_since is None:
            self.down_since = now

        if info:
            count = info["RestartCount"]
            if self.container == info["Id"]:
                delta = count - self.count if count >= self.count else count
                self.restarts.extend([now] * min(delta, 3))
            else:
                self.restarts.clear()
            self.container, self.count = info["Id"], count
        while self.restarts and now - self.restarts[0] >= 600:
            self.restarts.popleft()
        return {
            "down": int(self.down_since is not None and now - self.down_since >= 60),
            "restarts": int(len(self.restarts) >= 3),
            "oom": int(self.oom_at is not None and now - self.oom_at < 60),
        }


def publish(flags):
    timestamp = str(time.time_ns())
    streams = [
        {"stream": {"app": "grit-container-watch", "container": name},
         "values": [[timestamp, json.dumps(values)]]}
        for name, values in flags.items()
    ]
    request = urllib.request.Request(
        "http://loki:3100/loki/api/v1/push",
        json.dumps({"streams": streams}).encode(),
        {"Content-Type": "application/json"},
    )
    with urllib.request.urlopen(request, timeout=4):
        pass


def main():
    services = {}
    previous = {}
    since = time.time_ns()
    last_sent = 0
    filters = json.dumps({"type": ["container"], "event": ["oom"]})
    while True:
        try:
            active = backend()
            names = (*FIXED, active)
            snapshot = {n: json.loads(get("/containers/" + n + "/json") or "{}") for n in names}
            until = time.time_ns()
            query = urllib.parse.urlencode({
                "since": f"{since // 10**9}.{since % 10**9:09d}",
                "until": f"{until // 10**9}.{until % 10**9:09d}",
                "filters": filters,
            })
            events = get("/events?" + query).splitlines()
            if backend() != active:
                continue

            now = time.monotonic()
            services = {n: services.get(n) or Service() for n in names}
            for line in events:
                event = json.loads(line)
                name = event["Actor"]["Attributes"].get("name")
                if name in services and event["timeNano"] > since:
                    services[name].oom_at = now
            since = until
            flags = {n: services[n].update(snapshot[n], now) for n in names}
            if flags != previous or now - last_sent >= 30:
                # Explicitly clear retired slots even while their previous samples are in Loki.
                retired = {n: dict(down=0, restarts=0, oom=0) for n in previous.keys() - flags.keys()}
                publish({**retired, **flags})
                previous, last_sent = flags, now
            Path("/tmp/ready").touch()
        except (OSError, ValueError, http.client.HTTPException) as error:
            print("container observation failed:", type(error).__name__, flush=True)
        time.sleep(5)


if __name__ == "__main__":
    main()
