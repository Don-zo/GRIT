package grit.domain.friend.service;

import grit.domain.friend.dto.FriendResponseDto.ActivityStatus;
import grit.domain.friend.dto.FriendResponseDto;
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
import java.util.Comparator;
import java.util.List;
import java.util.Set;
import java.util.stream.IntStream;
import lombok.RequiredArgsConstructor;
import org.springframework.dao.DataAccessException;
import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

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

    public void heartbeat(Long memberId) {
        redis.opsForValue().set(onlineKey(memberId), "1", ONLINE_TTL);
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

        try {
            Set<String> studying = roomStatus.getActiveParticipants(
                    friends.stream().map(MemberResponseDto::nickname).toList());
            List<String> online = redis.opsForValue().multiGet(
                    friends.stream().map(friend -> onlineKey(friend.id())).toList());
            return IntStream.range(0, friends.size()).mapToObj(i -> {
                MemberResponseDto friend = friends.get(i);
                ActivityStatus status = online.get(i) == null ? ActivityStatus.OFFLINE : ActivityStatus.ONLINE;
                return new FriendResponseDto(friend,
                        studying.contains(friend.nickname()) ? ActivityStatus.STUDYING : status);
            }).toList();
        } catch (DataAccessException e) {
            return friends.stream().map(friend -> new FriendResponseDto(friend, ActivityStatus.OFFLINE)).toList();
        }
    }

    private MemberResponseDto toFriendDto(Member member) {
        String imageUrl = s3Service.resolveUrl(S3Directory.PROFILE_IMAGES, member.getImageName());
        return MemberResponseDto.fromForFriend(member, imageUrl);
    }
}
