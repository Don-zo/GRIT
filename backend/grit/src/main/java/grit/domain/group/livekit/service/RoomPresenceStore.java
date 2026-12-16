package grit.domain.group.livekit.service;

import java.time.Duration;
import java.util.ArrayList;
import java.util.List;
import java.util.Objects;
import livekit.LivekitModels.ParticipantInfo;
import livekit.LivekitModels.Room;
import lombok.RequiredArgsConstructor;
import org.springframework.core.io.ClassPathResource;
import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.data.redis.core.script.DefaultRedisScript;
import org.springframework.stereotype.Component;

@Component
@RequiredArgsConstructor
class RoomPresenceStore {
    private static final String SEQUENCE = "livekit:presence:sequence";
    private static final DefaultRedisScript<Long> UPDATE = new DefaultRedisScript<>();
    static {
        UPDATE.setLocation(new ClassPathResource("redis/room-presence.lua"));
        UPDATE.setResultType(Long.class);
    }

    private final StringRedisTemplate redis;

    long beginSnapshot() {
        return Objects.requireNonNull(redis.opsForValue().increment(SEQUENCE));
    }

    static boolean included(ParticipantInfo person) {
        return person.getKind() == ParticipantInfo.Kind.STANDARD && !person.getIdentity().isBlank()
                && !person.getSid().isBlank();
    }

    long update(String action, Room room, long revision, List<ParticipantInfo> participants) {
        String prefix = "livekit:room:" + room.getName();
        long created = room.getCreationTimeMs() > 0 ? room.getCreationTimeMs() : room.getCreationTime() * 1000;
        List<String> args = new ArrayList<>(List.of(action, room.getName(), room.getSid(),
                Long.toString(created), Long.toString(Duration.ofDays(1).toSeconds()), Long.toString(revision)));
        for (ParticipantInfo person : participants) {
            args.add(person.getIdentity());
            args.add(person.getSid());
            args.add(Long.toString(person.getJoinedAtMs() > 0 ? person.getJoinedAtMs() : person.getJoinedAt() * 1000));
        }
        return Objects.requireNonNull(redis.execute(UPDATE,
                List.of(prefix + ":participants", prefix + ":connections", prefix + ":meta", SEQUENCE),
                args.toArray()));
    }
}
