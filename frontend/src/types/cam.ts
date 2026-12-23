export interface NameBadgeProps {
    statusMessage?: string;
    name: string;
    isMuted: boolean;
    onToggleMute?: () => void;
}
