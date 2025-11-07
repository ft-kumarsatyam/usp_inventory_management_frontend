'use client';

import { useEffect, useRef, useState } from 'react';
import type { LeafletMouseEvent, Marker as LeafletMarker } from 'leaflet';
import type {
  MapContainer as RLMapContainer,
  TileLayer as RLTileLayer,
  Marker as RLMarker,
  Popup as RLPopup,
  useMapEvents as RLUseMapEvents,
  useMap as RLUseMap,
} from 'react-leaflet';
import 'leaflet/dist/leaflet.css';

interface MapProps {
  position: [number, number];
  setPosition: React.Dispatch<React.SetStateAction<[number, number]>>;
}

type LeafletComponents = {
  MapContainer: typeof RLMapContainer;
  TileLayer: typeof RLTileLayer;
  Marker: typeof RLMarker;
  Popup: typeof RLPopup;
  useMapEvents: typeof RLUseMapEvents;
  useMap: typeof RLUseMap;
};

const MapClient = ({ position, setPosition }: MapProps) => {
  const markerRef = useRef<LeafletMarker | null>(null);
  const [leafletComponents, setLeafletComponents] = useState<LeafletComponents | null>(null);

  useEffect(() => {
    const loadLeaflet = async () => {
      const reactLeaflet = await import('react-leaflet');
      await import('leaflet');
      setLeafletComponents(reactLeaflet);
    };
    loadLeaflet();
  }, []);

  useEffect(() => {
    if (markerRef.current) {
      markerRef.current.openPopup();
    }
  }, [position]);

  if (!leafletComponents) return null;

  const { MapContainer, TileLayer, Marker, Popup, useMapEvents, useMap } = leafletComponents;

  const FlyToPosition = ({ position }: { position: [number, number] }) => {
    const map = useMap();
    useEffect(() => {
      map.flyTo(position, 13);
    }, [position, map]);
    return null;
  };

  const LocationMarker = ({ setPosition }: { setPosition: MapProps['setPosition'] }) => {
    useMapEvents({
      click(e: LeafletMouseEvent) {
        const { lat, lng } = e.latlng;
        setPosition([lat, lng]);
      },
    });
    return null;
  };

  return (
    <MapContainer
      center={position}
      zoom={13}
      scrollWheelZoom={true}
      className="w-full h-full"
      attributionControl={false}
      zoomControl={false}
    >
      <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
      <Marker position={position} ref={markerRef}>
        <Popup>
          Selected Latitude: {position[0].toFixed(2)} & Longitude: {position[1].toFixed(2)}
        </Popup>
      </Marker>
      <LocationMarker setPosition={setPosition} />
      <FlyToPosition position={position} />
    </MapContainer>
  );
};

export default MapClient;
