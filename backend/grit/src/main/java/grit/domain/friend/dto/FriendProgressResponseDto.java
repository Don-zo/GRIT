package grit.domain.friend.dto;

import grit.domain.todo.dto.AchievementOverviewResponseDTO;

public record FriendProgressResponseDto(
        AchievementOverviewResponseDTO achievement,
        StudyTime studyTime
) {
    public record StudyTime(long currentWeekStudyTimeSeconds, Long weeklyStudyTimeGoalSeconds) {}
}
