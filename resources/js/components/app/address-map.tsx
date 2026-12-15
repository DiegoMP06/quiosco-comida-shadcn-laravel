import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { useEffect, useMemo, useRef, useState } from 'react';
import { MapContainer, Marker, TileLayer, useMapEvents } from 'react-leaflet';

// Corregir icono por defecto de Leaflet para Vite
const customMarkerIcon = new L.Icon({
    iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
    iconRetinaUrl:
        'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
    shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
    iconSize: [25, 41],
    iconAnchor: [12, 41],
    popupAnchor: [1, -34],
    shadowSize: [41, 41],
});

type AddressMapProps = {
    lat: number;
    lng: number;
    onChange?: (lat: number, lng: number) => void;
    readOnly?: boolean;
    className?: string;
};

function LocationMarker({
    position,
    onChange,
    readOnly,
}: {
    position: [number, number];
    onChange?: (lat: number, lng: number) => void;
    readOnly?: boolean;
}) {
    const markerRef = useRef<L.Marker>(null);

    useMapEvents({
        click(e) {
            if (!readOnly && onChange) {
                onChange(e.latlng.lat, e.latlng.lng);
            }
        },
    });

    const eventHandlers = useMemo(
        () => ({
            dragend() {
                const marker = markerRef.current;
                if (marker != null && onChange) {
                    const latlng = marker.getLatLng();
                    onChange(latlng.lat, latlng.lng);
                }
            },
        }),
        [onChange],
    );

    return (
        <Marker
            draggable={!readOnly}
            eventHandlers={eventHandlers}
            position={position}
            ref={markerRef}
            icon={customMarkerIcon}
        />
    );
}

export function AddressMap({
    lat,
    lng,
    onChange,
    readOnly = false,
    className = 'h-72 w-full rounded-lg border overflow-hidden',
}: AddressMapProps) {
    const [mounted, setMounted] = useState(false);

    useEffect(() => {
        setMounted(true);
    }, []);

    if (!mounted) {
        return (
            <div
                className={`${className} flex items-center justify-center bg-muted text-sm text-muted-foreground`}
            >
                Cargando mapa...
            </div>
        );
    }

    const initialPos: [number, number] = [lat || 19.4326, lng || -99.1332];

    return (
        <div className={className}>
            <MapContainer
                center={initialPos}
                zoom={14}
                scrollWheelZoom={false}
                className="h-full w-full"
            >
                <TileLayer
                    attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
                    url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                />
                <LocationMarker
                    position={initialPos}
                    onChange={onChange}
                    readOnly={readOnly}
                />
            </MapContainer>
        </div>
    );
}
