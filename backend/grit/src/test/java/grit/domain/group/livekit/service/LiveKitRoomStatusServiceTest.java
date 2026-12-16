package grit.domain.group.livekit.service;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.verifyNoInteractions;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import java.util.List;
import java.util.Map;
import livekit.LivekitModels.ParticipantInfo;
import livekit.LivekitModels.Room;
import livekit.LivekitWebhook.WebhookEvent;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.dao.QueryTimeoutException;
import org.springframework.data.redis.core.RedisCallback;
import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.data.redis.core.script.RedisScript;

@ExtendWith(MockitoExtension.class)
@SuppressWarnings({"rawtypes", "unchecked"})
class LiveKitRoomStatusServiceTest {

    @Mock
    private StringRedisTemplate redisTemplate;

    @Mock
    private RoomPresenceStore store;

    @Mock
    private LiveRoomDirectory directory;

    private LiveKitRoomStatusService service;

    @BeforeEach
    void setUp() {
        service = new LiveKitRoomStatusService(redisTemplate, store, directory);
    }

    @Test
    void currentRoomIsExcludedFromOtherRoomParticipation() {
        when(redisTemplate.execute(
                any(RedisScript.class),
                eq(List.of(
                        "livekit:participant:member:rooms",
                        "livekit:participant:member:rooms:indexed"
                )),
                eq("group:CURRENT")
        )).thenReturn(0L);

        boolean result = service.isParticipatingInOtherRoom(
                "member",
                "CURRENT",
                () -> {
                    throw new AssertionError("fast path must not load group memberships");
                }
        );

        assertThat(result).isFalse();
    }

    @Test
    void returnsTrueWhenReverseIndexContainsAnotherRoom() {
        when(redisTemplate.execute(
                any(RedisScript.class),
                eq(List.of(
                        "livekit:participant:member:rooms",
                        "livekit:participant:member:rooms:indexed"
                )),
                eq("group:CURRENT")
        )).thenReturn(1L);

        boolean result = service.isParticipatingInOtherRoom(
                "member",
                "CURRENT",
                () -> {
                    throw new AssertionError("fast path must not load group memberships");
                }
        );

        assertThat(result).isTrue();
    }

    @Test
    void redisFailureIsPropagatedInsteadOfReturningFalse() {
        when(redisTemplate.execute(
                any(RedisScript.class),
                eq(List.of(
                        "livekit:participant:member:rooms",
                        "livekit:participant:member:rooms:indexed"
                )),
                eq("group:CURRENT")
        ))
                .thenThrow(new QueryTimeoutException("timeout"));

        assertThatThrownBy(() ->
                service.isParticipatingInOtherRoom("member", "CURRENT", List::of))
                .isInstanceOf(QueryTimeoutException.class);
    }

    @Test
    void missingReverseIndexIsBackfilledFromExistingRoomIndexes() {
        when(redisTemplate.execute(
                any(RedisScript.class),
                eq(List.of(
                        "livekit:participant:member:rooms",
                        "livekit:participant:member:rooms:indexed"
                )),
                eq("group:CURRENT")
        )).thenReturn(-1L);
        when(redisTemplate.executePipelined(any(RedisCallback.class)))
                .thenReturn(List.of(false, true));

        boolean result = service.isParticipatingInOtherRoom(
                "member",
                "CURRENT",
                () -> List.of("CURRENT", "OTHER")
        );

        assertThat(result).isTrue();
        verify(redisTemplate).execute(
                any(RedisScript.class),
                eq(List.of(
                        "livekit:participant:member:rooms",
                        "livekit:participant:member:rooms:indexed"
                )),
                eq("86400"),
                eq("group:OTHER")
        );
    }

    @Test
    void joinPassesBothSessionIdentifiers() {
        WebhookEvent event = participantEvent("participant_joined", "group:CURRENT", "member", "PA_1");
        service.applyWebhookEvent(event);
        verify(store).update("participant_joined", event.getRoom(), 0, List.of(event.getParticipant()));
    }

    @Test
    void ignoresNonStandardParticipants() {
        WebhookEvent event = participantEvent("participant_joined", "group:CURRENT", "member", "PA_1");
        service.applyWebhookEvent(event.toBuilder().setParticipant(event.getParticipant().toBuilder()
                .setKind(ParticipantInfo.Kind.AGENT)).build());
        verifyNoInteractions(store);
    }

    @Test
    void onlyConfirmedLastLeaveReturnsGroupCode() {
        WebhookEvent event = participantEvent("participant_left", "group:ABC123", "member", "PA_1");
        when(store.update("participant_left", event.getRoom(), 0, List.of(event.getParticipant())))
                .thenReturn(-1L, 1L, 0L);
        assertThat(service.applyWebhookEvent(event)).isEmpty();
        assertThat(service.applyWebhookEvent(event)).isEmpty();
        assertThat(service.applyWebhookEvent(event)).contains("ABC123");
    }

    @Test
    void fallbackDistinguishesUnavailableFromEmpty() {
        when(redisTemplate.executePipelined(any(RedisCallback.class))).thenThrow(new QueryTimeoutException("timeout"));
        when(directory.counts(List.of("ABC123"))).thenReturn(Map.of("ABC123", 0), Map.of());
        assertThat(service.getParticipantCount("ABC123")).isZero();
        assertThat(service.getParticipantCount("ABC123")).isNull();
    }

    @Test
    void ignoresEventsOutsideManagedGroupRooms() {
        service.applyWebhookEvent(participantEvent("participant_joined", "external-room", "member", "PA_1"));
        verifyNoInteractions(store);
    }

    private WebhookEvent participantEvent(
            String eventName,
            String roomName,
            String identity,
            String participantSid
    ) {
        return WebhookEvent.newBuilder()
                .setEvent(eventName)
                .setRoom(Room.newBuilder().setName(roomName).setSid("RM_1"))
                .setParticipant(ParticipantInfo.newBuilder()
                        .setIdentity(identity)
                        .setSid(participantSid))
                .build();
    }
}
