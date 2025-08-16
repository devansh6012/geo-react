import React, { useState, useEffect, useRef } from 'react';

const GoogleMapsApp = () => {
  const mapRef = useRef(null);
  const [map, setMap] = useState(null);
  const [selectedLocation, setSelectedLocation] = useState(null);
  const [showDetails, setShowDetails] = useState(false);

  // Sample coordinates data - replace with your actual data
  const locations = [
    {
      id: 'loc_001',
      name: 'New York City',
      lat: 40.7128,
      lng: -74.0060,
      description: 'The Big Apple'
    },
    {
      id: 'loc_002', 
      name: 'Los Angeles',
      lat: 34.0522,
      lng: -118.2437,
      description: 'City of Angels'
    },
    {
      id: 'loc_003',
      name: 'Chicago',
      lat: 41.8781,
      lng: -87.6298,
      description: 'Windy City'
    },
    {
      id: 'loc_004',
      name: 'Miami',
      lat: 25.7617,
      lng: -80.1918,
      description: 'Magic City'
    }
  ];

  // Load Google Maps API
  useEffect(() => {
    const loadGoogleMaps = () => {
      // Check if Google Maps is already loaded
      if (window.google && window.google.maps) {
        initializeMap();
        return;
      }

      // Create script element
      const script = document.createElement('script');
      script.src = `https://maps.googleapis.com/maps/api/js?key=${import.meta.env.VITE_GOOGLE_MAPS_API_KEY}&libraries=places`;
      script.async = true;
      script.defer = true;
      script.onload = initializeMap;
      script.onerror = () => {
        console.error('Failed to load Google Maps API');
        // For demo purposes, we'll show a message instead
        alert('Google Maps API failed to load. Please add your API key.');
      };
      
      document.head.appendChild(script);
    };

    loadGoogleMaps();
  }, []);

  const initializeMap = () => {
    if (!mapRef.current) return;

    // Initialize map
    const mapInstance = new window.google.maps.Map(mapRef.current, {
      zoom: 4,
      center: { lat: 39.8283, lng: -98.5795 }, // Center of USA
      mapTypeId: 'roadmap',
      styles: [
        {
          featureType: 'poi',
          elementType: 'labels',
          stylers: [{ visibility: 'off' }]
        }
      ]
    });

    setMap(mapInstance);

    // Add markers for each location
    locations.forEach(location => {
      const marker = new window.google.maps.Marker({
        position: { lat: location.lat, lng: location.lng },
        map: mapInstance,
        title: location.name,
        animation: window.google.maps.Animation.DROP
      });

      // Add click event listener to marker
      marker.addListener('click', () => {
        handleMarkerClick(location);
      });

      // Optional: Add info window on hover
      const infoWindow = new window.google.maps.InfoWindow({
        content: `
          <div style="padding: 8px;">
            <h3 style="margin: 0 0 4px 0; color: #333;">${location.name}</h3>
            <p style="margin: 0; color: #666; font-size: 14px;">${location.description}</p>
            <p style="margin: 4px 0 0 0; color: #999; font-size: 12px;">Click for details</p>
          </div>
        `
      });

      marker.addListener('mouseover', () => {
        infoWindow.open(mapInstance, marker);
      });

      marker.addListener('mouseout', () => {
        infoWindow.close();
      });
    });
  };

  const handleMarkerClick = (location) => {
    setSelectedLocation(location);
    setShowDetails(true);
    
    // Here you can also navigate to another page or route
    // For example, using React Router:
    // navigate(`/location/${location.id}`);
    
    // Or you can make an API call with the location ID
    console.log('Location clicked:', location.id);
  };

  const handleBackToMap = () => {
    setShowDetails(false);
    setSelectedLocation(null);
  };

  // Mock function to simulate sending ID to an API
  const sendLocationData = async (locationId) => {
    try {
      // Replace this with your actual API call
      console.log('Sending location ID to API:', locationId);
      
      // Simulate API call
      const response = await fetch('/api/location', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ locationId })
      });
      
      alert(`Location data sent successfully! ID: ${locationId}`);
    } catch (error) {
      console.error('Error sending location data:', error);
      alert('Error sending location data');
    }
  };

  if (showDetails && selectedLocation) {
    return (
      <div className="min-h-screen bg-gray-50 p-6">
        <div className="max-w-2xl mx-auto bg-white rounded-lg shadow-lg">
          <div className="p-6">
            <button 
              onClick={handleBackToMap}
              className="mb-4 px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600 transition-colors"
            >
              ← Back to Map
            </button>
            
            <h1 className="text-3xl font-bold text-gray-800 mb-4">{selectedLocation.name}</h1>
            
            <div className="bg-gray-50 p-4 rounded-lg mb-6">
              <h2 className="text-lg font-semibold mb-2">Location Details</h2>
              <p><strong>ID:</strong> {selectedLocation.id}</p>
              <p><strong>Description:</strong> {selectedLocation.description}</p>
              <p><strong>Coordinates:</strong> {selectedLocation.lat}, {selectedLocation.lng}</p>
            </div>
            
            <div className="flex gap-4">
              <button
                onClick={() => sendLocationData(selectedLocation.id)}
                className="px-6 py-2 bg-green-500 text-white rounded hover:bg-green-600 transition-colors"
              >
                Send Location Data
              </button>
              
              <button
                onClick={() => window.open(`https://www.google.com/maps?q=${selectedLocation.lat},${selectedLocation.lng}`, '_blank')}
                className="px-6 py-2 bg-purple-500 text-white rounded hover:bg-purple-600 transition-colors"
              >
                Open in Google Maps
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-100">
      {/* Header */}
      <div className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <h1 className="text-2xl font-bold text-gray-800">Interactive Map Locations</h1>
          <p className="text-gray-600 mt-1">Click on any marker to view location details</p>
        </div>
      </div>

      {/* Map Container */}
      <div className="relative">
        <div 
          ref={mapRef} 
          className="w-full h-[calc(100vh-120px)]"
          style={{ minHeight: '600px' }}
        />
        
        {/* Loading overlay */}
        {!map && (
          <div className="absolute inset-0 bg-gray-200 flex items-center justify-center">
            <div className="text-center">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto mb-4"></div>
              <p className="text-gray-600">Loading Google Maps...</p>
              <p className="text-sm text-gray-500 mt-2">
                Note: You'll need to add your Google Maps API key for this to work
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Locations List */}
      <div className="bg-white border-t p-4">
        <div className="max-w-7xl mx-auto">
          <h2 className="text-lg font-semibold mb-3">Available Locations</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {locations.map(location => (
              <div 
                key={location.id}
                onClick={() => handleMarkerClick(location)}
                className="p-3 border rounded-lg cursor-pointer hover:bg-gray-50 hover:shadow-md transition-all"
              >
                <h3 className="font-medium text-gray-800">{location.name}</h3>
                <p className="text-sm text-gray-600">{location.description}</p>
                <p className="text-xs text-gray-500 mt-1">ID: {location.id}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default GoogleMapsApp;