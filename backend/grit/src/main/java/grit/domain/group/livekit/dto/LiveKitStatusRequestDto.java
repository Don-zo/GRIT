package grit.domain.group.livekit.dto;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;

public record LiveKitStatusRequestDto(
        @NotNull
        @Pattern(regexp = "(STUDYING|RESTING|RESTROOM|EATING|IN_LECTURE|ON_CALL|AWAY|NAPPING)?")
        String message,
        @Min(1) @Max(1440) Integer returnMinutes
) {
}
