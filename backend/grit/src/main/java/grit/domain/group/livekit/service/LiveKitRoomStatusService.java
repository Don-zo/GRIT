package grit.domain.group.livekit.service;

import java.nio.charset.StandardCharsets;
import java.time.Duration;
import java.util.ArrayList;
import java.util.Collection;
import java.util.HashSet;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.Set;
import java.util.function.Supplier;
import livekit.LivekitWebhook.WebhookEvent;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.dao.DataAccessException;
import org.springframework.data.redis.core.RedisCallback;
import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.data.redis.core.script.DefaultRedisScript;
import org.springframework.stereotype.Service;

@Slf4j
@Service
@RequiredArgsConstructor
public class LiveKitRoomStatusService {

    private static final String ROOM_NAME_PREFIX = "group:";
    private static final String PARTICIPANTS_KEY_PREFIX = "livekit:room:";
    private static final String PARTICIPANTS_KEY_SUFFIX = ":participants";
    private static final String PARTICIPANT_ROOMS_KEY_PREFIX = "livekit:participant:";
    private static final String PARTICIPANT_ROOMS_KEY_SUFFIX = ":rooms";
    private static final String PARTICIPANT_ROOMS_INDEXED_KEY_SUFFIX = ":indexed";
    private static final String EVENT_PARTICIPANT_JOINED = "participant_joined";
    private static final String EVENT_PARTICIPANT_LEFT = "participant_left";
    private static final String EVENT_ROOM_FINISHED = "room_finished";
    private static final Duration STATUS_TTL = Duration.ofHours(24);
    private static final DefaultRedisScript<Long> HAS_OTHER_ROOM_SCRIPT = new DefaultRedisScript<>("""
            if redis.call('EXISTS', KEYS[2]) == 0 then
                return -1
            end
            local roomCount = redis.call('SCARD', KEYS[1])
            if roomCount == 0 then
                return 0
            end
            if roomCount > 1 then
                return 1
            end
            if redis.call('SISMEMBER', KEYS[1], ARGV[1]) == 1 then
                return 0
            end
            return 1
            """, Long.class);
    private static final DefaultRedisScript<Long> BACKFILL_PARTICIPANT_ROOMS_SCRIPT = new DefaultRedisScript<>("""
            if redis.call('EXISTS', KEYS[2]) == 1 then
                return 0
            end
            for index = 2, #ARGV do
                redis.call('SADD', KEYS[1], ARGV[index])
            end
            if #ARGV > 1 then
                redis.call('EXPIRE', KEYS[1], ARGV[1])
            end
            redis.call('SET', KEYS[2], '1', 'EX', ARGV[1])
            return 1
            """, Long.class);

    private final StringRedisTemplate redisTemplate;
    private final RoomPresenceStore store;
    private final LiveRoomDirectory directory;

    public Optional<String> applyWebhookEvent(WebhookEvent event) {
        String roomName = event.getRoom().getName();
        if (!roomName.startsWith(ROOM_NAME_PREFIX) || roomName.length() == ROOM_NAME_PREFIX.length()
                || event.getRoom().getSid().isBlank()) {
            return Optional.empty();
        }

        String action = event.getEvent();
        boolean finished = EVENT_ROOM_FINISHED.equals(action);
        boolean participantEvent = EVENT_PARTICIPANT_JOINED.equals(action) || EVENT_PARTICIPANT_LEFT.equals(action);
        if (!finished && (!participantEvent || !RoomPresenceStore.included(event.getParticipant()))) {
            return Optional.empty();
        }
        try {
            long remaining = store.update(action, event.getRoom(), 0,
                    finished ? List.of() : List.of(event.getParticipant()));
            if (EVENT_PARTICIPANT_LEFT.equals(action) && remaining == 0) {
                return Optional.of(roomName.substring(ROOM_NAME_PREFIX.length()));
            }
        } catch (DataAccessException failure) {
            log.warn("Unable to update room presence", failure);
        }
        return Optional.empty();
    }

    public Integer getParticipantCount(String groupCode) {
        return getParticipantCounts(List.of(groupCode)).get(groupCode);
    }

    public Map<String, Integer> getParticipantCounts(Collection<String> groupCodes) {
        Map<String, Integer> participantCounts = new LinkedHashMap<>();
        if (groupCodes.isEmpty()) {
            return participantCounts;
        }

        List<String> codes = groupCodes.stream().toList();
        try {
            List<Object> results = redisTemplate.executePipelined((RedisCallback<Object>) connection -> {
                for (String groupCode : codes) {
                    String key = participantsKey(roomName(groupCode));
                    connection.setCommands().sCard(key.getBytes(StandardCharsets.UTF_8));
                }
                return null;
            });

            for (int i = 0; i < codes.size(); i++) {
                Object result = results.get(i);
                if (!(result instanceof Number number)) return directory.counts(codes);
                int count = number.intValue();
                participantCounts.put(codes.get(i), count);
            }
        } catch (DataAccessException ignored) {
            return directory.counts(codes);
        }

        return participantCounts;
    }

    public Set<String> getActiveParticipants(List<String> identities) {
        if (identities.isEmpty()) {
            return Set.of();
        }
        List<Object> counts = redisTemplate.executePipelined((RedisCallback<Object>) connection -> {
            for (String identity : identities) {
                connection.setCommands().sCard(participantRoomsKey(identity).getBytes(StandardCharsets.UTF_8));
            }
            return null;
        });
        Set<String> active = new HashSet<>();
        for (int i = 0; i < identities.size(); i++) {
            if (counts.get(i) instanceof Number count && count.longValue() > 0) {
                active.add(identities.get(i));
            }
        }
        return active;
    }

    public boolean isParticipatingInOtherRoom(
            String identity,
            String currentGroupCode,
            Supplier<? extends Collection<String>> memberGroupCodesSupplier
    ) {
        String participantRoomsKey = participantRoomsKey(identity);
        String participantRoomsIndexedKey = participantRoomsIndexedKey(identity);
        Long result = redisTemplate.execute(
                HAS_OTHER_ROOM_SCRIPT,
                List.of(participantRoomsKey, participantRoomsIndexedKey),
                roomName(currentGroupCode)
        );
        if (result == null) {
            throw new IllegalStateException("LiveKit room participation lookup returned no result.");
        }
        if (!Long.valueOf(-1L).equals(result)) {
            return Long.valueOf(1L).equals(result);
        }

        List<String> joinedRoomNames =
                findJoinedRoomsFromLegacyIndex(identity, memberGroupCodesSupplier.get());
        backfillParticipantRooms(participantRoomsKey, participantRoomsIndexedKey, joinedRoomNames);
        String currentRoomName = roomName(currentGroupCode);
        return joinedRoomNames.stream().anyMatch(joinedRoomName -> !joinedRoomName.equals(currentRoomName));
    }

    private List<String> findJoinedRoomsFromLegacyIndex(
            String identity,
            Collection<String> memberGroupCodes
    ) {
        List<String> roomNames = memberGroupCodes.stream()
                .distinct()
                .map(this::roomName)
                .toList();
        if (roomNames.isEmpty()) {
            return List.of();
        }

        byte[] identityBytes = identity.getBytes(StandardCharsets.UTF_8);
        List<Object> results = redisTemplate.executePipelined((RedisCallback<Object>) connection -> {
            for (String candidateRoomName : roomNames) {
                connection.setCommands().sIsMember(
                        participantsKey(candidateRoomName).getBytes(StandardCharsets.UTF_8),
                        identityBytes
                );
            }
            return null;
        });

        List<String> joinedRoomNames = new ArrayList<>();
        for (int i = 0; i < roomNames.size(); i++) {
            if (Boolean.TRUE.equals(results.get(i))) {
                joinedRoomNames.add(roomNames.get(i));
            }
        }
        return joinedRoomNames;
    }

    private void backfillParticipantRooms(
            String participantRoomsKey,
            String participantRoomsIndexedKey,
            List<String> joinedRoomNames
    ) {
        List<String> arguments = new ArrayList<>();
        arguments.add(String.valueOf(STATUS_TTL.toSeconds()));
        arguments.addAll(joinedRoomNames);
        redisTemplate.execute(
                BACKFILL_PARTICIPANT_ROOMS_SCRIPT,
                List.of(participantRoomsKey, participantRoomsIndexedKey),
                arguments.toArray()
        );
    }

    private String roomName(String groupCode) {
        return ROOM_NAME_PREFIX + groupCode;
    }

    private String participantsKey(String roomName) {
        return PARTICIPANTS_KEY_PREFIX + roomName + PARTICIPANTS_KEY_SUFFIX;
    }

    private String participantRoomsKey(String identity) {
        return PARTICIPANT_ROOMS_KEY_PREFIX + identity + PARTICIPANT_ROOMS_KEY_SUFFIX;
    }

    private String participantRoomsIndexedKey(String identity) {
        return participantRoomsKey(identity) + PARTICIPANT_ROOMS_INDEXED_KEY_SUFFIX;
    }
}
