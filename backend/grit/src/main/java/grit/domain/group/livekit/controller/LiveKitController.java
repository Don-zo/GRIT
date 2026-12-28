package grit.domain.group.livekit.controller;

import org.springframework.web.bind.annotation.PutMapping;
import grit.domain.group.livekit.dto.LiveKitStatusRequestDto;
import grit.domain.auth.infrastructure.jwt.MemberPrincipal;
import grit.domain.group.livekit.constraint.ReactionEmoji;
import grit.domain.group.livekit.dto.LiveKitReactionRequestDto;
import grit.domain.group.livekit.dto.OtherRoomParticipationResponseDto;
import grit.domain.group.livekit.dto.SupportReactionsResponseDto;
import grit.domain.group.livekit.service.LiveKitService;
import grit.domain.member.entity.Member;
import grit.domain.member.service.MemberService;
import io.livekit.server.AccessToken;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import java.util.Arrays;
import java.util.List;
import java.util.Map;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@Tag(name = "LiveKit", description = "LiveKit 토큰 발급 관련 API")
@RestController
@RequiredArgsConstructor
@RequestMapping("/api/group/{groupCode}/livekit")
public class LiveKitController {

    private final MemberService memberService;
    private final LiveKitService liveKitService;

    private static final List<SupportReactionsResponseDto> SUPPORTED_REACTIONS =
            Arrays.stream(ReactionEmoji.values())
                    .map(e -> new SupportReactionsResponseDto(e.name(), e.getEmoji()))
                    .toList();

    @Operation(summary = "LiveKit 토큰 발급", description = "화상 회의 참여를 위한 LiveKit 액세스 토큰을 발급합니다.")
    @ApiResponses(value = {
            @ApiResponse(responseCode = "200", description = "토큰 발급 성공")
    })
    @GetMapping("/token")
    public ResponseEntity<Map<String, Object>> getToken(
            @AuthenticationPrincipal MemberPrincipal memberPrincipal,
            @PathVariable String groupCode) {

        Member member = memberService.findMemberById(memberPrincipal.id());
        AccessToken token = liveKitService.generateToken(member, groupCode);
        return ResponseEntity.ok(Map.of("token", token.toJwt()));
    }

    @Operation(
            summary = "다른 LiveKit 방 참여 여부 조회",
            description = "현재 그룹 방을 제외한 다른 그룹 방에 참여 중인지 true/false로 반환합니다."
    )
    @ApiResponses(value = {
            @ApiResponse(responseCode = "200", description = "조회 성공"),
            @ApiResponse(responseCode = "403", description = "그룹 멤버가 아님")
    })
    @GetMapping("/other-room")
    public ResponseEntity<OtherRoomParticipationResponseDto> isParticipatingInOtherRoom(
            @AuthenticationPrincipal MemberPrincipal memberPrincipal,
            @PathVariable String groupCode) {

        Member member = memberService.findMemberById(memberPrincipal.id());
        boolean isInOtherRoom = liveKitService.isParticipatingInOtherRoom(member, groupCode);
        return ResponseEntity.ok(new OtherRoomParticipationResponseDto(isInOtherRoom));
    }

    @GetMapping("/reactions")
    public ResponseEntity<List<SupportReactionsResponseDto>> getSupportReactions() {

        return ResponseEntity.ok(SUPPORTED_REACTIONS);
    }

    @PostMapping("/reaction")
    public ResponseEntity<Void> sendReaction(
            @AuthenticationPrincipal MemberPrincipal memberPrincipal,
            @PathVariable String groupCode,
            @Valid @RequestBody LiveKitReactionRequestDto requestDto) {

        Member member = memberService.findMemberById(memberPrincipal.id());
        liveKitService.sendReaction(member, groupCode, requestDto.emoji());
        return ResponseEntity.noContent().build();
    }

    @Operation(summary = "본인 상태 변경", description = "빈 문자열을 보내면 상태가 해제됩니다.")
    @PutMapping("/status")
    public ResponseEntity<Void> updateStatus(
            @AuthenticationPrincipal MemberPrincipal memberPrincipal,
            @PathVariable String groupCode,
            @Valid @RequestBody LiveKitStatusRequestDto requestDto) {
        Member member = memberService.findMemberById(memberPrincipal.id());
        String status = requestDto.message();
        if (!status.isEmpty()) {
            long startedAt = System.currentTimeMillis();
            Integer minutes = requestDto.returnMinutes();
            String returnAt = minutes == null ? "" : Long.toString(startedAt + minutes * 60_000L);
            status += "@" + returnAt + "@" + startedAt;
        }
        liveKitService.updateStatus(member, groupCode, status);
        return ResponseEntity.noContent().build();
    }
}
