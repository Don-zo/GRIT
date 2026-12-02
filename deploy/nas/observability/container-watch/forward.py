"""Forward fresh snapshots to Loki without access to Docker."""
import http.client
import json
import time
import urllib.request
from pathlib import Path


def publish(timestamp, flags):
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
    sent = None
    while True:
        try:
            timestamp, flags = json.loads(Path("/status/latest").read_text())
            if timestamp != sent and time.time_ns() - int(timestamp) < 60 * 10**9:
                publish(timestamp, flags)
                sent = timestamp
                Path("/tmp/ready").touch()
        except (OSError, ValueError, http.client.HTTPException) as error:
            print("snapshot delivery failed:", type(error).__name__, flush=True)
        time.sleep(1)


if __name__ == "__main__":
    main()
