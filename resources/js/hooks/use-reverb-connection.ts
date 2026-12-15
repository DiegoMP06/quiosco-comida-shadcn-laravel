import { ConnectionState } from '@/enums/echo';
import { echo } from '@/lib/echo';
import { useEffect, useState } from 'react';

export function useReverbConnection(onReconnect?: () => void) {
    const [state, setState] = useState<ConnectionState>(() => {
        try {
            return (
                (echo?.connector?.pusher?.connection
                    ?.state as ConnectionState) || 'connected'
            );
        } catch {
            return 'connected';
        }
    });

    useEffect(() => {
        const pusherConnection = echo?.connector?.pusher?.connection;
        if (!pusherConnection) return;

        let wasDisconnected = false;

        const handleStateChange = (states: {
            previous: string;
            current: string;
        }) => {
            const current = states.current as ConnectionState;
            setState(current);

            if (
                current === 'disconnected' ||
                current === 'unavailable' ||
                current === 'failed'
            ) {
                wasDisconnected = true;
            }

            if (current === 'connected' && wasDisconnected) {
                wasDisconnected = false;
                onReconnect?.();
            }
        };

        pusherConnection.bind('state_change', handleStateChange);

        return () => {
            pusherConnection.unbind('state_change', handleStateChange);
        };
    }, [onReconnect]);

    return {
        state,
        isConnected: state === 'connected',
        isConnecting: state === 'connecting',
    };
}
