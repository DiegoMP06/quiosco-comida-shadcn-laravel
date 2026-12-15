import { useCurrentTime } from "@/hooks/use-current-time";
import { useReverbConnection } from "@/hooks/use-reverb-connection";
import { router } from "@inertiajs/react";
import { Clock, Utensils } from "lucide-react";
import { useCallback } from "react";
import ConnectionStatus from "../../app/connection-status";
import ToggleScreenButton from "./toggle-screen-button";
import { ConnectionState } from "@/enums/echo";

type ScreenHeaderProps = {
    connectionState: ConnectionState;
};

export default function ScreenHeader({ connectionState }: ScreenHeaderProps) {
    const currentTime = useCurrentTime();

    return (
        <header className="flex items-center justify-between border-b bg-card/60 px-6 py-4 shadow-xs backdrop-blur-md">
            <div className="flex items-center gap-3">
                <div className="flex size-10 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-sm">
                    <Utensils className="size-6" />
                </div>
                <div>
                    <h1 className="text-xl leading-none font-black tracking-tight sm:text-2xl">
                        Quiosco Comida
                    </h1>
                    <p className="mt-0.5 text-xs font-semibold text-muted-foreground">
                        Estado de Pedidos en Vivo
                    </p>
                </div>
            </div>

            <div className="flex items-center gap-4">
                <ConnectionStatus state={connectionState} />

                {currentTime && (
                    <div className="hidden items-center gap-1.5 rounded-lg border bg-muted/60 px-3 py-1.5 font-mono text-sm font-bold sm:flex">
                        <Clock className="size-4 text-muted-foreground" />
                        <span>{currentTime}</span>
                    </div>
                )}

                <div className="flex items-center gap-1">
                    <ToggleScreenButton />
                </div>
            </div>
        </header>
    );
}
