import { UserRound } from "lucide-react";

interface AvatarProps {
  size?: number;
  src?: string | null;
}

export default function Avatar({ size = 140, src }: AvatarProps) {
  return (
    <div
      className="flex shrink-0 items-center justify-center overflow-hidden rounded-full bg-green-semidark text-green-light"
      style={{
        width: size,
        height: size,
      }}
    >
      {src ? (
        <img src={src} alt="" className="h-full w-full object-cover" />
      ) : (
        <UserRound
          aria-hidden
          size={size * 0.5}
          strokeWidth={size < 60 ? 1.75 : size < 100 ? 1.4 : 1.1}
        />
      )}
    </div>
  );
}
