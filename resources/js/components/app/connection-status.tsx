import { getConnectionStateLabel } from "@/enums/echo";
import { ConnectionState } from "@/hooks/use-reverb-connection";
import { cn } from "@/lib/utils";
import { Radio } from "lucide-react";

type ConnectionStatusProps = {
    state: ConnectionState;
    className?: string;
    showLabel?: boolean;
};

export function ConnectionStatus({
    state,
    className,
    showLabel = true,
}: ConnectionStatusProps) {
    const isConnected = state === "connected";
    const isConnecting = state === "connecting";

    return (
        <div
            className={cn(
                "inline-flex items-center gap-2 rounded-full px-2.5 py-1 text-xs font-semibold backdrop-blur-xs transition-colors",
                isConnected &&
                    "border border-emerald-500/20 bg-emerald-500/10 text-emerald-700 dark:text-emerald-400",
                isConnecting &&
                    "border border-amber-500/20 bg-amber-500/10 text-amber-700 dark:text-amber-400",
                !isConnected &&
                    !isConnecting &&
                    "border border-destructive/20 bg-destructive/10 text-destructive",
                className,
            )}
            title={`Estado de conexión WebSocket: ${state}`}
        >
            <span className="relative flex size-2">
                {isConnected && (
                    <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75 duration-1000" />
                )}
                {isConnecting && (
                    <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-amber-400 opacity-75" />
                )}
                <span
                    className={cn(
                        "relative inline-flex size-2 rounded-full",
                        isConnected && "bg-emerald-500",
                        isConnecting && "bg-amber-500",
                        !isConnected && !isConnecting && "bg-destructive",
                    )}
                />
            </span>

            {showLabel && (
                <span className="flex items-center gap-1 font-mono text-[11px] tracking-tight">
                    <Radio className="size-3" />
                    {isConnected && getConnectionStateLabel(state)}
                    {isConnecting && getConnectionStateLabel(state)}
                    {!isConnected &&
                        !isConnecting &&
                        getConnectionStateLabel(state)}
                </span>
            )}
        </div>
    );
}

export default ConnectionStatus;
