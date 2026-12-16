package grit.domain.friend.service;

import static grit.domain.friend.dto.FriendResponseDto.ActivityStatus.*;
import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.Mockito.*;

import grit.domain.friend.dto.FriendResponseDto;
import grit.domain.group.livekit.service.LiveKitRoomStatusService;
import grit.domain.member.entity.Member;
import grit.domain.member.service.MemberService;
import grit.global.s3.S3Service;
import java.time.Duration;
import java.util.Arrays;
import java.util.List;
import java.util.Set;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.dao.QueryTimeoutException;
import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.data.redis.core.ValueOperations;
import tools.jackson.databind.json.JsonMapper;

@ExtendWith(MockitoExtension.class)
class FriendServiceTest {
    @Mock StringRedisTemplate redis;
    @Mock ValueOperations<String, String> values;
    @Mock LiveKitRoomStatusService rooms;
    @Mock MemberService members;
    @Mock S3Service s3;
    @InjectMocks FriendService service;

    @Test
    void heartbeatRenewsExpiringKey() {
        when(redis.opsForValue()).thenReturn(values);
        Member me = mock(Member.class);
        when(members.findMemberById(7L)).thenReturn(me);
        when(me.getNickname()).thenReturn("me");
        when(rooms.getActiveParticipants(List.of("me"))).thenReturn(Set.of());
        assertThat(service.heartbeat(7L)).isEqualTo(ONLINE);
        verify(values).set("presence:online:7", "1", Duration.ofSeconds(90));
    }

    @Test
    void heartbeatReflectsRoomParticipationOnAnotherDevice() {
        Member me = mock(Member.class);
        when(members.findMemberById(7L)).thenReturn(me);
        when(me.getNickname()).thenReturn("me");
        when(redis.opsForValue()).thenReturn(values);
        when(rooms.getActiveParticipants(List.of("me"))).thenReturn(Set.of("me"));
        assertThat(service.heartbeat(7L)).isEqualTo(STUDYING);
    }

    @Test
    void roomParticipationOverridesBothHeartbeatStates() {
        Member me = mock(Member.class);
        var friends = Set.of(friend(4, "d"), friend(2, "b"), friend(1, "a"), friend(3, "c"));
        when(me.getFriends()).thenReturn(friends);
        when(rooms.getActiveParticipants(List.of("a", "b", "c", "d"))).thenReturn(Set.of("c", "d"));
        when(redis.opsForValue()).thenReturn(values);
        when(values.multiGet(List.of("presence:online:1", "presence:online:2", "presence:online:3", "presence:online:4")))
                .thenReturn(Arrays.asList(null, "1", null, "1"));

        var result = service.getFriendList(me);
        assertThat(result).extracting(FriendResponseDto::activityStatus)
                .containsExactly(OFFLINE, ONLINE, STUDYING, STUDYING);
        assertThat(new JsonMapper().writeValueAsString(result.get(1)))
                .contains("\"id\":2", "\"nickname\":\"b\"", "\"activityStatus\":\"ONLINE\"")
                .doesNotContain("email", "member");
    }

    @Test
    void keepsStudyStatusWhenHeartbeatLookupFails() {
        Member me = mock(Member.class);
        Member friend = friend(1, "a");
        when(me.getFriends()).thenReturn(Set.of(friend));
        when(rooms.getActiveParticipants(List.of("a"))).thenReturn(Set.of("a"));
        when(redis.opsForValue()).thenReturn(values);
        when(values.multiGet(List.of("presence:online:1"))).thenThrow(new QueryTimeoutException("timeout"));

        assertThat(service.getFriendList(me)).extracting(FriendResponseDto::activityStatus)
                .containsExactly(STUDYING);
    }

    private Member friend(long id, String nickname) {
        Member member = mock(Member.class);
        when(member.getId()).thenReturn(id);
        when(member.getNickname()).thenReturn(nickname);
        return member;
    }
}
