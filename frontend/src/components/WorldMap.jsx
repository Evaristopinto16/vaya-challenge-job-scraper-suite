import { useState } from 'react';
import { ComposableMap, Geographies, Geography, ZoomableGroup, Marker } from 'react-simple-maps';

const geoUrl = "https://cdn.jsdelivr.net/npm/world-atlas@2/countries-110m.json";

export default function WorldMap({ onSelectCity, cities = [] }) {
  const [position, setPosition] = useState({ coordinates: [0, 20], zoom: 1 });
  const [tooltip, setTooltip] = useState(null);

  return (
    <div className="world-map-wrapper">
      <div className="map-controls">
        <button onClick={() => setPosition(p => ({ ...p, zoom: Math.min(p.zoom * 1.5, 4) }))}>+</button>
        <button onClick={() => setPosition(p => ({ ...p, zoom: Math.max(p.zoom / 1.5, 1) }))}>−</button>
      </div>

      <ComposableMap projectionConfig={{ scale: 140 }} style={{ width: "100%", height: "100%" }}>
        <ZoomableGroup 
          zoom={position.zoom} 
          center={position.coordinates}
          onMoveEnd={({ coordinates, zoom }) => setPosition({ coordinates, zoom })}
        >
          <Geographies geography={geoUrl}>
            {({ geographies }) =>
              geographies.map((geo) => (
                <Geography
                  key={geo.rsmKey}
                  geography={geo}
                  style={{
                    default: { fill: "#E5E7EB", outline: "none", stroke: "#fff", strokeWidth: 0.5 },
                    hover: { fill: "#D1D5DB", outline: "none" },
                    pressed: { fill: "#D1D5DB", outline: "none" },
                  }}
                />
              ))
            }
          </Geographies>

          {/* Marcadores das cidades com vagas (acesos) */}
          {cities.map(({ city, coordinates, jobs }) => (
            <Marker key={city} coordinates={coordinates}>
              <g
                onClick={() => onSelectCity && onSelectCity(city)}
                onMouseEnter={() => setTooltip(`${city} (${jobs} vagas)`)}
                onMouseLeave={() => setTooltip(null)}
                style={{ cursor: 'pointer' }}
              >
                {/* Pulso animado */}
                <circle r={6} fill="#E86A61" opacity={0.3}>
                  <animate attributeName="r" from="6" to="14" dur="1.5s" repeatCount="indefinite" />
                  <animate attributeName="opacity" from="0.4" to="0" dur="1.5s" repeatCount="indefinite" />
                </circle>
                {/* Ponto central */}
                <circle r={4} fill="#E86A61" stroke="#fff" strokeWidth={1.5} />
              </g>
            </Marker>
          ))}
        </ZoomableGroup>
      </ComposableMap>

      {tooltip && <div className="map-tooltip">{tooltip}</div>}
    </div>
  );
}