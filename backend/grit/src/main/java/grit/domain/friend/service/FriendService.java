package grit.domain.friend.service;

import grit.domain.friend.dto.FriendResponseDto;
import grit.domain.friend.dto.FriendResponseDto.ActivityStatus;
import grit.domain.group.livekit.service.LiveKitRoomStatusService;
import grit.domain.member.dto.MemberResponseDto;
import grit.domain.member.entity.Member;
import grit.domain.member.service.MemberService;
import grit.global.exception.EntityAlreadyExistsException;
import grit.global.exception.EntityNotFoundException;
import grit.global.exception.SelfReferenceException;
import grit.global.s3.S3Directory;
import grit.global.s3.S3Service;
import java.time.Duration;
import java.util.ArrayList;
import java.util.Collections;
import java.util.Comparator;
import java.util.List;
import java.util.Set;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.dao.DataAccessException;
import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Slf4j
@Service
@RequiredArgsConstructor
public class FriendService {

    private static final Duration ONLINE_TTL = Duration.ofSeconds(90);

    private final StringRedisTemplate redis;
    private final LiveKitRoomStatusService roomStatus;
    private final MemberService memberService;
    private final S3Service s3Service;

    @Transactional
    public MemberResponseDto addFriend(Member member, String friendNickname) {
        Member friend = memberService.findMemberByNickname(friendNickname);

        if (member.equals(friend)) {
            throw new SelfReferenceException("자기 자신은 친구로 추가할 수 없습니다.");
        }
        if (member.getFriends().contains(friend)) {
            throw new EntityAlreadyExistsException("이미 친구 추가된 사용자입니다.");
        }

        member.addFriend(friend);
        friend.addFriend(member);
        return toFriendDto(friend);
    }

    @Transactional
    public MemberResponseDto removeFriend(Member member, String friendNickname) {
        Member friend = memberService.findMemberByNickname(friendNickname);

        if (member.equals(friend)) {
            throw new SelfReferenceException("자기 자신을 친구 목록에서 삭제할 수 없습니다.");
        }
        if (!member.getFriends().contains(friend)) {
            throw new EntityNotFoundException("해당 사용자는 친구 목록에 존재하지 않습니다.");
        }

        member.removeFriend(friend);
        friend.removeFriend(member);
        return toFriendDto(friend);
    }

    public ActivityStatus heartbeat(Long memberId) {
        String nickname = memberService.findMemberById(memberId).getNickname();
        redis.opsForValue().set(onlineKey(memberId), "1", ONLINE_TTL);
        if (nickname == null || nickname.isBlank()) {
            return ActivityStatus.ONLINE;
        }
        boolean studying = roomStatus.getActiveParticipants(List.of(nickname)).contains(nickname);
        return ActivityStatus.resolve(studying, true);
    }

    private String onlineKey(Long memberId) {
        return "presence:online:" + memberId;
    }

    @Transactional(readOnly = true)
    public List<FriendResponseDto> getFriendList(Member member) {
        List<MemberResponseDto> friends = member.getFriends().stream()
                .map(this::toFriendDto)
                .sorted(Comparator.comparing(MemberResponseDto::nickname))
                .toList();
        if (friends.isEmpty()) {
            return List.of();
        }

        Set<String> studying = findStudyingFriends(friends);
        List<String> heartbeats = findHeartbeats(friends);
        List<FriendResponseDto> result = new ArrayList<>(friends.size());
        for (int i = 0; i < friends.size(); i++) {
            MemberResponseDto friend = friends.get(i);
            ActivityStatus status = ActivityStatus.resolve(
                    studying.contains(friend.nickname()), heartbeats.get(i) != null);
            result.add(new FriendResponseDto(friend, status));
        }
        return result;
    }

    private Set<String> findStudyingFriends(List<MemberResponseDto> friends) {
        try {
            return roomStatus.getActiveParticipants(friends.stream().map(MemberResponseDto::nickname).toList());
        } catch (DataAccessException e) {
            log.warn("친구 스터디룸 참여 상태 조회 실패", e);
            return Set.of();
        }
    }

    private List<String> findHeartbeats(List<MemberResponseDto> friends) {
        List<String> keys = friends.stream().map(friend -> onlineKey(friend.id())).toList();
        try {
            return redis.opsForValue().multiGet(keys);
        } catch (DataAccessException e) {
            log.warn("친구 접속 상태 조회 실패", e);
            return Collections.nCopies(keys.size(), null);
        }
    }

    private MemberResponseDto toFriendDto(Member member) {
        String imageUrl = s3Service.resolveUrl(S3Directory.PROFILE_IMAGES, member.getImageName());
        return MemberResponseDto.fromForFriend(member, imageUrl);
    }
}
