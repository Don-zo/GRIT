#!/usr/bin/env bash
# Run from backend/grit. Use an isolated, socket-only Redis instance.
set -euo pipefail
dir=$(mktemp -d /tmp/grit-presence.XXXXXXXX)
redis-server --dir "$dir" --port 0 --unixsocket "$dir/redis.sock" --save '' --appendonly no >"$dir/log" &
pid=$!
trap 'kill "$pid" 2>/dev/null || true; wait "$pid" || true; rm -f "$dir/log" "$dir/redis.sock"; rmdir "$dir"' EXIT
for _ in {1..50}; do [[ -S "$dir/redis.sock" ]] && break; sleep .05; done
redis() { redis-cli -s "$dir/redis.sock" --raw "$@"; }
expect() {
    local expected=$1
    shift
    local actual
    actual=$("$@")
    if [[ "$actual" != "$expected" ]]; then
        echo "$* expected $expected, got $actual" >&2
        exit 1
    fi
}
update() {
    redis --eval src/main/resources/redis/room-presence.lua members connections meta sequence , "$1" group:A "$2" "$3" 86400 "${@:4}"
}
expect 1 update participant_joined RM1 10 0 user PA1 11
revision=$(redis INCR sequence)
expect 1 update participant_joined RM1 10 0 user PA2 12
expect -1 update participant_left RM1 10 0 user PA1 11
expect -1 update participant_joined RM1 10 0 user PA1 11
expect -1 update snapshot RM1 10 "$revision" user PA1 11
expect PA2 redis HGET connections user
expect 1 update participant_joined RM2 20 0 other PA3 21
expect -1 update room_finished RM1 10 0
expect 0 redis SCARD livekit:participant:user:rooms
expect 1 redis SCARD members
expect 1 update snapshot RM2 20 "$(redis INCR sequence)" user PA4 22
expect 0 redis SCARD livekit:participant:other:rooms
expect 1 redis SISMEMBER livekit:participant:user:rooms group:A
redis EXPIRE members 10 >/dev/null
expect 0 update snapshot RM2 20 "$(redis INCR sequence)" user PA4 22
[[ $(redis TTL members) -gt 86000 ]]
expect 0 update participant_left RM2 20 0 user PA4 22
expect -1 update participant_joined RM2 20 0 user PA4 22
expect 1 update snapshot RM2 20 "$(redis INCR sequence)" user PA5 23
expect 1 update snapshot '' 0 "$(redis INCR sequence)"
expect 0 redis SCARD members
expect 0 redis SCARD livekit:participant:user:rooms
echo 'Room presence checks passed'
