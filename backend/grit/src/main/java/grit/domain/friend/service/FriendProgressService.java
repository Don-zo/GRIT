package grit.domain.friend.service;

import grit.domain.friend.dto.FriendProgressResponseDto;
import grit.domain.member.dto.MemberStudyTimeResponseDto;
import grit.domain.member.entity.Member;
import grit.domain.member.repository.MemberRepository;
import grit.domain.studytime.service.StudyTimeService;
import grit.domain.todo.service.TodoService;
import grit.global.exception.EntityNotFoundException;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class FriendProgressService {

    private final MemberRepository memberRepository;
    private final TodoService todoService;
    private final StudyTimeService studyTimeService;

    @Transactional(readOnly = true)
    public FriendProgressResponseDto getProgress(Long memberId, Long friendId) {
        Member friend = memberRepository.findFriend(memberId, friendId)
                .orElseThrow(() -> new EntityNotFoundException("친구 목록에 없는 사용자입니다."));
        MemberStudyTimeResponseDto time = studyTimeService.getStudyTime(friend);
        return new FriendProgressResponseDto(
                todoService.getLast7DaysAchievement(friend.getId()),
                new FriendProgressResponseDto.StudyTime(
                        time.currentWeekStudyTimeSeconds(), time.weeklyStudyTimeGoalSeconds())
        );
    }
}
