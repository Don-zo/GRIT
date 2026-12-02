#!/usr/bin/env bash
set -euo pipefail

source_dir="$(dirname "$0")/observability/grafana/provisioning"
target=/volume1/docker/grit/observability/grafana/provisioning
test -d "$target/datasources"
stage=$(mktemp -d "$(dirname "$target")/.grafana.XXXXXXXX")
changed=()
restart=false

healthy() {
  docker exec grafana curl -fsS --max-time 3 localhost:3000/api/health |
    grep -q '"database": *"ok"'
}

finish() {
  status=$?
  trap - EXIT
  if (( status != 0 && ${#changed[@]} )); then
    echo "Restoring previous Grafana files from $stage" >&2
    for dir in "${changed[@]}"; do
      if [[ -d "$target/$dir" ]]; then
        mv "$target/$dir" "$stage/failed-$dir"
      fi
      if [[ -d "$stage/old-$dir" ]]; then
        mv "$stage/old-$dir" "$target/$dir"
      fi
    done
    if $restart; then docker restart grafana; fi
  fi
  rm -rf -- "$stage"
  exit "$status"
}
trap finish EXIT

healthy
since=$(date -u +%Y-%m-%dT%H:%M:%SZ)
for dir in boards dashboards alerting; do
  if diff -qr "$source_dir/$dir" "$target/$dir" >/dev/null; then continue; fi
  cp -R "$source_dir/$dir" "$stage/$dir"
  chmod -R a+rX "$stage/$dir"
  if [[ -d "$target/$dir" ]]; then mv "$target/$dir" "$stage/old-$dir"; fi
  changed+=("$dir")
  mv "$stage/$dir" "$target/$dir"
  if [[ "$dir" != boards ]]; then restart=true; fi
done

if (( ${#changed[@]} == 0 )); then exit 0; fi
if $restart; then
  docker restart grafana
  for attempt in {1..60}; do
    if healthy 2>/dev/null; then break; fi
    sleep 3
  done
else
  # The dashboard file provider polls every 30 seconds.
  sleep 35
fi
healthy
docker logs --since "$since" grafana > "$stage/log" 2>&1
if grep -E 'logger=provisioning\.(dashboard|alerting).*level=error' "$stage/log"; then
  exit 1
fi
