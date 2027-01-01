import { Check } from "lucide-react";
import ProgressRing from "@/components/ProgressRing";

interface CircularProgressProps {
  value: number;
  size?: number;
  thickness?: number;
}

export default function CircularProgress({
  value,
  size = 30,
  thickness = 3.5,
}: CircularProgressProps) {
  return (
    <ProgressRing
      value={value}
      size={size}
      thickness={thickness}
      className="text-green-semidark"
      trackClassName="text-green-darkest/10"
    >
      {value >= 100 && (
        <Check
          aria-hidden
          className="text-green-semidark"
          size={size * 0.45}
          strokeWidth={3}
        />
      )}
    </ProgressRing>
  );
}
