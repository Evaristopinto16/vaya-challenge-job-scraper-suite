import { useState } from 'react';
import { ComposableMap, Geographies, Geography, ZoomableGroup } from 'react-simple-maps';

const geoUrl = "https://cdn.jsdelivr.net/npm/world-atlas@2/countries-110m.json";

export default function WorldMap({ onSelectCountry, availableCountries = [] }) {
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
              geographies.map((geo) => {
                const isAvailable = availableCountries.includes(geo.properties.name);
                return (
                  <Geography
                    key={geo.rsmKey}
                    geography={geo}
                    onMouseEnter={() => setTooltip(geo.properties.name)}
                    onMouseLeave={() => setTooltip(null)}
                    onClick={() => onSelectCountry && onSelectCountry(geo.properties.name)}
                    style={{
                      default: { 
                        fill: isAvailable ? "#E86A61" : "#E5E7EB", 
                        outline: "none", stroke: "#fff", strokeWidth: 0.5, transition: "all 0.2s" 
                      },
                      hover: { 
                        fill: isAvailable ? "#D65A51" : "#D1D5DB", 
                        outline: "none", cursor: isAvailable ? "pointer" : "default" 
                      },
                      pressed: { fill: "#D65A51", outline: "none" },
                    }}
                  />
                );
              })
            }
          </Geographies>
        </ZoomableGroup>
      </ComposableMap>

      {tooltip && <div className="map-tooltip">{tooltip}</div>}
    </div>
  );
}