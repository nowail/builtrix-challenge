import React, { useEffect, useMemo } from 'react'
import { MapContainer, TileLayer, CircleMarker, Tooltip } from 'react-leaflet'
import 'leaflet/dist/leaflet.css'

type Props = { buildings: any[]; onPick: (cpe: string) => void }
export default function MapWidget({ buildings, onPick }: Props) {
  const center = useMemo(() => ({ lat: buildings[0]?.lat || 48.8566, lon: buildings[0]?.lon || 2.3522 }), [buildings])
  const maxKwh = Math.max(1, ...buildings.map(b => b.totalarea || 1))
  return (
    <div className="card">
      <h4>Buildings Map</h4>
      <div className="map">
        <MapContainer center={[center.lat, center.lon]} zoom={5} style={{ height: '100%', width: '100%' }}>
          <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
          {buildings.map((b) => (
            <CircleMarker key={b.cpe} center={[b.lat, b.lon]} radius={6 + 14 * (b.totalarea / maxKwh)} pathOptions={{ color: '#60a5fa' }} eventHandlers={{ click: () => onPick(b.cpe) }}>
              <Tooltip>
                <div>
                  <strong>{b.name}</strong><br />
                  {b.fulladdress}<br />
                  Area: {b.totalarea.toLocaleString()} m²
                </div>
              </Tooltip>
            </CircleMarker>
          ))}
        </MapContainer>
      </div>
      <div className="legend">Click a marker to filter charts.</div>
    </div>
  )
}
