export const ConnectionState = {
    Connected: 'connected',
    Connecting: 'connecting',
    Disconnected: 'disconnected',
    Unavailable: 'unavailable',
    Failed: 'failed',
} as const;

export type ConnectionState =
    (typeof ConnectionState)[keyof typeof ConnectionState];

export const CONNECTION_STATE_LABELS: Record<ConnectionState, string> = {
    [ConnectionState.Connected]: 'Conectado',
    [ConnectionState.Connecting]: 'Conectando',
    [ConnectionState.Disconnected]: 'Desconectado',
    [ConnectionState.Unavailable]: 'No Disponible',
    [ConnectionState.Failed]: 'Fallido',
};

export function getConnectionStateLabel(
    status: ConnectionState | (string & {}),
): string {
    return CONNECTION_STATE_LABELS[status as ConnectionState] ?? status;
}
