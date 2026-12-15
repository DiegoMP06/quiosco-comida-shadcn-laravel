import { useCallback, useEffect, useState } from 'react';

export function useFullScreen() {
    const [isFullScreen, setIsFullScreen] = useState(false);
    const [isSupported, setIsSupported] = useState(false);

    useEffect(() => {
        setIsSupported(Boolean(document.fullscreenEnabled));

        const handleFullScreenChange = () => {
            setIsFullScreen(Boolean(document.fullscreenElement));
        };

        handleFullScreenChange();

        document.addEventListener('fullscreenchange', handleFullScreenChange);

        return () => {
            document.removeEventListener(
                'fullscreenchange',
                handleFullScreenChange,
            );
        };
    }, []);

    const enterFullScreen = useCallback(async () => {
        if (!document.fullscreenEnabled || document.fullscreenElement) return;

        try {
            await document.documentElement.requestFullscreen();
        } catch {}
    }, []);

    const exitFullScreen = useCallback(async () => {
        if (!document.fullscreenElement) return;

        try {
            await document.exitFullscreen();
        } catch {}
    }, []);

    const toggleFullScreen = useCallback(async () => {
        if (!document.fullscreenElement) {
            await enterFullScreen();
        } else {
            await exitFullScreen();
        }
    }, [enterFullScreen, exitFullScreen]);

    return {
        isFullScreen,
        isSupported,
        enterFullScreen,
        exitFullScreen,
        toggleFullScreen,
    };
}
