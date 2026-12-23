package grit.domain.group.livekit.dto;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;

public record LiveKitStatusRequestDto(
        @NotNull
        @Pattern(regexp = "(STUDYING|RESTING|RESTROOM|EATING|DRINKING|ON_CALL|AWAY|NAPPING)?")
        String message
) {
}
