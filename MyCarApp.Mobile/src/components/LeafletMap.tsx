import React from 'react';
import { View, StyleSheet, Dimensions } from 'react-native';
import { WebView } from 'react-native-webview';

interface MapMarker {
  id: string;
  lat: number;
  lng: number;
  title: string;
  description?: string;
}

interface LeafletMapProps {
  markers?: MapMarker[];
  center?: { lat: number; lng: number };
  zoom?: number;
  onMarkerPress?: (marker: MapMarker) => void;
  style?: any;
}

const LeafletMap: React.FC<LeafletMapProps> = ({
  markers = [],
  center = { lat: -34.6037, lng: -58.3816 }, // Default to Buenos Aires
  zoom = 13,
  onMarkerPress,
  style,
}) => {
  const generateHTML = () => {
    const markersHTML = markers
      .map(
        (marker) => `
        L.marker([${marker.lat}, ${marker.lng}])
          .addTo(map)
          .bindPopup('<b>${marker.title}</b>${marker.description ? '<br>' + marker.description : ''}')
          .on('click', function() {
            window.ReactNativeWebView.postMessage(JSON.stringify({
              type: 'markerClick',
              markerId: '${marker.id}'
            }));
          })
      `
      )
      .join(';\n');

    return `
      <!DOCTYPE html>
      <html>
        <head>
          <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no" />
          <link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css" />
          <script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"></script>
          <style>
            body { margin: 0; padding: 0; }
            #map { width: 100%; height: 100vh; }
          </style>
        </head>
        <body>
          <div id="map"></div>
          <script>
            const map = L.map('map').setView([${center.lat}, ${center.lng}], ${zoom});
            
            L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
              attribution: '© OpenStreetMap contributors'
            }).addTo(map);
            
            ${markersHTML}
            
            // Handle marker clicks
            window.addEventListener('message', function(event) {
              const data = JSON.parse(event.data);
              if (data.type === 'markerClick') {
                window.ReactNativeWebView.postMessage(JSON.stringify({
                  type: 'markerClick',
                  markerId: data.markerId
                }));
              }
            });
          </script>
        </body>
      </html>
    `;
  };

  const handleMessage = (event: any) => {
    try {
      const data = JSON.parse(event.nativeEvent.data);
      if (data.type === 'markerClick' && onMarkerPress) {
        const marker = markers.find(m => m.id === data.markerId);
        if (marker) {
          onMarkerPress(marker);
        }
      }
    } catch (error) {
      console.error('Error parsing map message:', error);
    }
  };

  return (
    <View style={[styles.container, style]}>
      <WebView
        source={{ html: generateHTML() }}
        style={styles.webview}
        onMessage={handleMessage}
        javaScriptEnabled={true}
        domStorageEnabled={true}
        startInLoadingState={true}
        scalesPageToFit={false}
        scrollEnabled={false}
        bounces={false}
        showsHorizontalScrollIndicator={false}
        showsVerticalScrollIndicator={false}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    height: 300,
  },
  webview: {
    flex: 1,
  },
});

export default LeafletMap; 