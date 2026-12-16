package grit.domain.friend.dto;

import com.fasterxml.jackson.annotation.JsonUnwrapped;
import grit.domain.member.dto.MemberResponseDto;
import io.swagger.v3.oas.annotations.media.Schema;

public record FriendResponseDto(
        @JsonUnwrapped MemberResponseDto member,
        @Schema(description = "오프라인 / 온라인(휴식 중) / 스터디룸 참여 중")
        ActivityStatus activityStatus
) {
    public enum ActivityStatus {
        OFFLINE, ONLINE, STUDYING;

        public static ActivityStatus resolve(boolean studying, boolean online) {
            if (studying) {
                return STUDYING;
            }
            return online ? ONLINE : OFFLINE;
        }
    }
}
