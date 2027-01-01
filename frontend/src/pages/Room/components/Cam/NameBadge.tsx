import React from "react";
import { Mic, MicOff } from "lucide-react";
import type { NameBadgeProps } from "@/types/cam";

export const NameBadge: React.FC<NameBadgeProps> = ({
    name,
    isMuted,
    onToggleMute,
}) => {
    return (
        <div className="inline-flex min-w-0 items-center gap-1.5 text-white select-none">
            <div className="flex min-w-0 items-center gap-1 rounded-full bg-gray-darkest/60 px-3 py-1 font-light backdrop-blur-md">
                <button
                    onClick={onToggleMute}
                    className="flex shrink-0 items-center justify-center w-5 h-5"
                >
                    {isMuted ? (
                    <MicOff className="text-white w-4.5 h-4.5" strokeWidth={1.5}/>
                    ) : (
                    <Mic className="text-white w-4.5 h-4.5" strokeWidth={1.5}/>
                    )}
                </button>
                <span className="truncate text-[15px]" title={name}>{name}</span>
            </div>
        </div>
    );
};
