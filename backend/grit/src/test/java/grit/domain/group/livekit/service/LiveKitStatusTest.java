package grit.domain.group.livekit.service;

import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.Mockito.*;

import grit.domain.group.GroupService;
import grit.domain.group.entity.Group;
import grit.domain.member.entity.Member;
import grit.global.exception.AccessDeniedException;
import io.livekit.server.RoomServiceClient;
import java.time.Clock;
import java.util.Map;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.ValueSource;
import org.springframework.test.util.ReflectionTestUtils;

class LiveKitStatusTest {
    private final GroupService groups = mock(GroupService.class);
    private final Member member = mock(Member.class);
    private final Group group = mock(Group.class);
    private final RoomServiceClient client = mock(RoomServiceClient.class, RETURNS_DEEP_STUBS);
    private final LiveKitService service = new LiveKitService(groups, null, Clock.systemUTC(), null, null);

    LiveKitStatusTest() {
        ReflectionTestUtils.setField(service, "client", client);
        when(groups.findGroupByCode("abc")).thenReturn(group);
    }

    @Test
    void rejectsNonMemberBeforeCallingLiveKit() {
        assertThrows(AccessDeniedException.class, () -> service.updateStatus(member, "abc", "STUDYING"));
        verifyNoInteractions(client);
    }

    @ParameterizedTest
    @ValueSource(strings = {"STUDYING", "RESTING", ""})
    void updatesOnlyAuthenticatedMember(String message) throws Exception {
        when(groups.isMemberInGroup(member, group)).thenReturn(true);
        when(member.getNickname()).thenReturn("alice");
        when(group.getCode()).thenReturn("abc");
        var attributes = Map.of("grit.status", message);
        var call = client.updateParticipant("group:abc", "alice", null, null, null, attributes);
        when(call.execute()).thenReturn(retrofit2.Response.success(null));
        service.updateStatus(member, "abc", message);
        verify(call).execute();
    }
}
