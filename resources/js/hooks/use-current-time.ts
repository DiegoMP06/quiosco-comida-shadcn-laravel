import { useEffect, useState } from "react";

export function useCurrentTime() {
    const [currentTime, setCurrentTime] = useState<string>("");

    useEffect(() => {
        const updateClock = () => {
            const now = new Date();
            setCurrentTime(
                new Intl.DateTimeFormat("es-MX", {
                    hour: "2-digit",
                    minute: "2-digit",
                    second: "2-digit",
                }).format(now),
            );
        };

        updateClock();
        const interval = setInterval(updateClock, 1000);
        return () => clearInterval(interval);
    }, []);

    return currentTime;
}
