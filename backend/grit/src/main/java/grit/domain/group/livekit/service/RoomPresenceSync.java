package grit.domain.group.livekit.service;

import io.micrometer.core.instrument.Counter;
import io.micrometer.core.instrument.MeterRegistry;
import jakarta.annotation.PostConstruct;
import jakarta.annotation.PreDestroy;
import java.io.IOException;
import java.time.Instant;
import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.concurrent.Executors;
import java.util.concurrent.ScheduledExecutorService;
import java.util.concurrent.TimeUnit;
import java.util.concurrent.atomic.AtomicLong;
import livekit.LivekitModels.Room;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.redis.core.ScanOptions;
import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.stereotype.Component;

@Slf4j
@Component
class RoomPresenceSync {
    private static final String PREFIX = "livekit:room:";
    private static final String SUFFIX = ":participants";
    private final ScheduledExecutorService executor = Executors.newSingleThreadScheduledExecutor(
            Thread.ofPlatform().daemon().name("room-presence-sync").factory());
    private final StringRedisTemplate redis;
    private final RoomPresenceStore store;
    private final LiveRoomDirectory directory;
    private final Counter mismatches;
    private final Counter repairs;
    private final Counter failures;
    private final AtomicLong lastSuccess = new AtomicLong();

    RoomPresenceSync(StringRedisTemplate redis, RoomPresenceStore store, LiveRoomDirectory directory,
                     MeterRegistry metrics) {
        this.redis = redis;
        this.store = store;
        this.directory = directory;
        mismatches = metrics.counter("grit.presence.mismatches");
        repairs = metrics.counter("grit.presence.repairs");
        failures = metrics.counter("grit.presence.failures");
        metrics.gauge("grit.presence.last.success.seconds", lastSuccess);
    }

    @PostConstruct
    void start() {
        executor.scheduleWithFixedDelay(this::sync, 0, 30, TimeUnit.SECONDS);
    }

    @PreDestroy
    void stop() {
        executor.shutdownNow();
    }

    void sync() {
        try {
            long revision = store.beginSnapshot();
            Map<String, Room> active = directory.rooms(List.of());
            Set<String> names = new HashSet<>(active.keySet());
            try (var keys = redis.scan(ScanOptions.scanOptions().match(PREFIX + "group:*" + SUFFIX).count(200).build())) {
                while (keys.hasNext()) {
                    String key = keys.next();
                    names.add(key.substring(PREFIX.length(), key.length() - SUFFIX.length()));
                }
            }
            boolean complete = true;
            for (String name : names) {
                try {
                    Room room = active.get(name);
                    long result = room == null
                            ? store.update("snapshot", Room.newBuilder().setName(name).build(), revision, List.of())
                            : store.update("snapshot", room, revision, directory.participants(name));
                    if (result == 1) {
                        mismatches.increment();
                        repairs.increment();
                    }
                    if (result < 0) complete = false;
                } catch (IOException | RuntimeException failure) {
                    log.warn("Room presence refresh failed", failure);
                    failures.increment();
                    complete = false;
                }
            }
            if (complete) lastSuccess.set(Instant.now().getEpochSecond());
        } catch (IOException | RuntimeException failure) {
            failures.increment();
            log.warn("Room presence scan failed", failure);
        }
    }
}
