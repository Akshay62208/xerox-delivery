import { useEffect, useRef, useState } from "react";

export default function LocationPicker({ value, onChange }) {
  const mapContainerRef = useRef(null);
  const mapInstanceRef = useRef(null);
  const markerRef = useRef(null);

  const [coords, setCoords] = useState({ lat: 12.9716, lng: 77.5946 }); // Default center (e.g. Bangalore / Tech Hub)
  const [addressText, setAddressText] = useState(value || "");
  const [isLocating, setIsLocating] = useState(false);
  const [isSearching, setIsSearching] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState([]);
  const [statusMsg, setStatusMsg] = useState("");

  // Sync internal addressText with external value when changed externally
  useEffect(() => {
    if (value && value !== addressText) {
      setAddressText(value);
    }
  }, [value]);

  // Reverse geocode lat/lng to human-readable address
  const fetchAddressFromCoords = async (lat, lng) => {
    try {
      setStatusMsg("Fetching address details...");
      const res = await fetch(
        `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}&zoom=18&addressdetails=1`,
        { headers: { "Accept-Language": "en" } }
      );
      if (res.ok) {
        const data = await res.json();
        const display = data.display_name || `${lat.toFixed(5)}, ${lng.toFixed(5)}`;
        const shortAddress = [
          data.address?.building || data.address?.amenity || data.address?.college || data.address?.university,
          data.address?.road || data.address?.suburb || data.address?.neighbourhood,
          data.address?.city || data.address?.town || data.address?.county,
        ]
          .filter(Boolean)
          .join(", ") || display;

        const fullLocationString = `${shortAddress} [Coords: ${lat.toFixed(5)}, ${lng.toFixed(5)}]`;
        setAddressText(fullLocationString);
        onChange(fullLocationString);
        setStatusMsg("📍 Location pinned successfully!");
        setTimeout(() => setStatusMsg(""), 3000);
      }
    } catch (e) {
      console.warn("Reverse geocode error:", e);
      const fallback = `Pinned Location [Coords: ${lat.toFixed(5)}, ${lng.toFixed(5)}]`;
      setAddressText(fallback);
      onChange(fallback);
    }
  };

  // Initialize Leaflet Map
  useEffect(() => {
    if (!mapContainerRef.current) return;
    if (typeof window === "undefined" || !window.L) return;

    if (!mapInstanceRef.current) {
      const map = window.L.map(mapContainerRef.current, {
        center: [coords.lat, coords.lng],
        zoom: 15,
        zoomControl: true,
      });

      window.L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
        maxZoom: 19,
      }).addTo(map);

      // Custom pulsing map pin
      const customIcon = window.L.divIcon({
        className: "custom-map-marker",
        html: `<div class="marker-pin"></div><div class="marker-pulse"></div>`,
        iconSize: [30, 42],
        iconAnchor: [15, 42],
      });

      const marker = window.L.marker([coords.lat, coords.lng], {
        draggable: true,
        icon: customIcon,
      }).addTo(map);

      marker.bindPopup("<b>📍 Delivery Destination</b><br>Drag pin or click map to move").openPopup();

      marker.on("dragend", (event) => {
        const position = event.target.getLatLng();
        setCoords({ lat: position.lat, lng: position.lng });
        fetchAddressFromCoords(position.lat, position.lng);
      });

      map.on("click", (e) => {
        const { lat, lng } = e.latlng;
        marker.setLatLng([lat, lng]);
        setCoords({ lat, lng });
        fetchAddressFromCoords(lat, lng);
      });

      mapInstanceRef.current = map;
      markerRef.current = marker;
    }

    return () => {
      // Keep instance intact or cleanup if needed
    };
  }, []);

  // Update map center and marker when coords change programmatically
  const updateMapPosition = (lat, lng, zoom = 16) => {
    setCoords({ lat, lng });
    if (mapInstanceRef.current && markerRef.current) {
      mapInstanceRef.current.setView([lat, lng], zoom);
      markerRef.current.setLatLng([lat, lng]);
      markerRef.current.bindPopup("<b>📍 Delivery Destination</b><br>Updated location").openPopup();
    }
    fetchAddressFromCoords(lat, lng);
  };

  // Browser Geolocation
  const handleDetectLocation = () => {
    if (!navigator.geolocation) {
      setStatusMsg("Geolocation is not supported by your browser.");
      return;
    }

    setIsLocating(true);
    setStatusMsg("📡 Acquiring GPS position...");

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const { latitude, longitude } = position.coords;
        updateMapPosition(latitude, longitude, 17);
        setIsLocating(false);
      },
      (_error) => {
        setIsLocating(false);
        setStatusMsg("Could not detect location. Please search or click on map.");
        setTimeout(() => setStatusMsg(""), 4000);
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
    );
  };

  // Search Address / Landmark
  const handleSearch = async (e) => {
    e?.preventDefault();
    if (!searchQuery.trim()) return;

    setIsSearching(true);
    setStatusMsg("Searching location...");
    try {
      const res = await fetch(
        `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(searchQuery)}&limit=4`,
        { headers: { "Accept-Language": "en" } }
      );
      if (res.ok) {
        const data = await res.json();
        setSearchResults(data);
        if (data.length === 0) {
          setStatusMsg("No locations found. Try dragging the pin on the map.");
        } else {
          setStatusMsg("");
        }
      }
    } catch (_err) {
      setStatusMsg("Search failed. You can directly click on the map.");
    } finally {
      setIsSearching(false);
    }
  };

  const handleSelectSearchResult = (item) => {
    const lat = parseFloat(item.lat);
    const lng = parseFloat(item.lon);
    updateMapPosition(lat, lng, 17);
    setSearchResults([]);
    setSearchQuery("");
  };

  // Quick Campus Presets
  const campusPresets = [
    { label: "🏢 Central Library", note: "Near Entrance" },
    { label: "🏠 Student Hostel Block A", note: "Main Gate" },
    { label: "🏡 Student Hostel Block B", note: "Reception" },
    { label: "💻 Computer Science Dept.", note: "Ground Floor Lobby" },
    { label: "☕ Campus Cafeteria", note: "Outside Seating" },
  ];

  const handleApplyPreset = (preset) => {
    const combined = `${preset.label} (${preset.note}) [Coords: ${coords.lat.toFixed(5)}, ${coords.lng.toFixed(5)}]`;
    setAddressText(combined);
    onChange(combined);
    setStatusMsg(`Selected preset: ${preset.label}`);
    setTimeout(() => setStatusMsg(""), 3000);
  };

  const handleManualAddressChange = (e) => {
    const val = e.target.value;
    setAddressText(val);
    onChange(val);
  };

  const googleMapsUrl = `https://www.google.com/maps/search/?api=1&query=${coords.lat},${coords.lng}`;

  return (
    <div className="location-picker-card">
      <div className="location-picker-header">
        <div>
          <h4 className="picker-title">📍 Pin Delivery Location on Map</h4>
          <p className="picker-subtitle">
            Drop a pin on your campus building, hostel, or room so the delivery partner reaches you accurately.
          </p>
        </div>
        <button
          type="button"
          className="btn btn-gps"
          onClick={handleDetectLocation}
          disabled={isLocating}
        >
          {isLocating ? "📡 Locating..." : "🎯 Use My Current GPS"}
        </button>
      </div>

      {statusMsg && <div className="location-status-badge">{statusMsg}</div>}

      {/* Map Search Bar */}
      <div className="map-search-bar">
        <input
          type="text"
          placeholder="🔍 Search campus, landmark, road, or college name..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && handleSearch(e)}
        />
        <button type="button" className="btn btn-ghost btn-sm" onClick={handleSearch} disabled={isSearching}>
          {isSearching ? "Searching..." : "Search"}
        </button>
      </div>

      {/* Search results dropdown */}
      {searchResults.length > 0 && (
        <div className="search-results-list">
          {searchResults.map((res, i) => (
            <div
              key={i}
              className="search-result-item"
              onClick={() => handleSelectSearchResult(res)}
            >
              <span className="result-icon">📍</span>
              <span className="result-text">{res.display_name}</span>
            </div>
          ))}
        </div>
      )}

      {/* Interactive Map Container */}
      <div className="map-wrapper">
        <div ref={mapContainerRef} className="leaflet-map-element" />
        <div className="map-overlay-tip">
          <span>💡 Click anywhere on map or drag pin to adjust your delivery spot</span>
        </div>
      </div>

      {/* Campus Quick Presets */}
      <div className="presets-container">
        <span className="presets-label">🎓 Quick Campus Spots:</span>
        <div className="presets-tags">
          {campusPresets.map((preset, idx) => (
            <button
              key={idx}
              type="button"
              className="preset-chip"
              onClick={() => handleApplyPreset(preset)}
            >
              {preset.label}
            </button>
          ))}
        </div>
      </div>

      {/* Detailed Final Address Field */}
      <div className="address-confirm-box">
        <label className="field-label">
          <span>📝 Delivery Address & Room / Landmark Note</span>
          <a
            href={googleMapsUrl}
            target="_blank"
            rel="noreferrer"
            className="gmaps-preview-link"
          >
            🗺️ Open Pin in Google Maps ↗
          </a>
        </label>
        <textarea
          rows={2}
          value={addressText}
          onChange={handleManualAddressChange}
          placeholder="e.g. Room 304, Kaveri Hostel Block B, Near North Gate"
          required
          className="address-textarea"
        />
      </div>
    </div>
  );
}
