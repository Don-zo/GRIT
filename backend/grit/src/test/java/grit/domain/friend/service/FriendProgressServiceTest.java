package grit.domain.friend.service;

import grit.domain.member.dto.MemberStudyTimeResponseDto;
import grit.domain.member.entity.Member;
import grit.domain.member.repository.MemberRepository;
import grit.domain.studytime.service.StudyTimeService;
import grit.domain.todo.dto.AchievementOverviewResponseDTO;
import grit.domain.todo.dto.DailyAchievementDTO;
import grit.domain.todo.service.TodoService;
import grit.global.exception.EntityNotFoundException;
import java.time.Instant;
import java.time.LocalDate;
import java.util.List;
import java.util.Optional;
import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

class FriendProgressServiceTest {
    private final MemberRepository members = mock(MemberRepository.class);
    private final TodoService todos = mock(TodoService.class);
    private final StudyTimeService studyTime = mock(StudyTimeService.class);
    private final FriendProgressService service = new FriendProgressService(members, todos, studyTime);

    @Test
    void returnsSelectedFriendsProgress() {
        var friend = Member.builder().id(2L).build();
        var today = LocalDate.of(2026, 12, 28);
        var achievement = new AchievementOverviewResponseDTO(List.of(), new DailyAchievementDTO(today, 4, 3));
        when(members.findFriend(1L, 2L)).thenReturn(Optional.of(friend));
        when(todos.getLast7DaysAchievement(2L)).thenReturn(achievement);
        when(studyTime.getStudyTime(friend)).thenReturn(
                new MemberStudyTimeResponseDto(today, 7200L, 1800L, false, Instant.EPOCH, null));

        var progress = service.getProgress(1L, 2L);

        assertSame(achievement, progress.achievement());
        assertEquals(1800L, progress.studyTime().currentWeekStudyTimeSeconds());
        assertEquals(7200L, progress.studyTime().weeklyStudyTimeGoalSeconds());
    }

    @Test
    void rejectsNonFriendsBeforeReadingProgress() {
        when(members.findFriend(1L, 3L)).thenReturn(Optional.empty());

        assertThrows(EntityNotFoundException.class, () -> service.getProgress(1L, 3L));
        verifyNoInteractions(todos, studyTime);
    }
}
