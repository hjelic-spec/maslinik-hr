import { useState } from 'react';
import { View, StyleSheet } from 'react-native';
import MapboxGL from '@rnmapbox/maps';
import type { Tree, Grove, FeatureCollection } from '../../lib/types';
import { HEALTH_STATUS_COLORS } from '../../lib/types';

const mapboxToken = process.env.EXPO_PUBLIC_MAPBOX_TOKEN;
if (mapboxToken) {
  MapboxGL.setAccessToken(mapboxToken);
}

interface GroveMapProps {
  grove?: Grove;
  trees?: Tree[];
  onTreePress?: (tree: Tree) => void;
  onMapLongPress?: (coords: { longitude: number; latitude: number }) => void;
  initialCenter?: [number, number];
  showWmsOverlay?: boolean;
}

const DGU_WMS_URL = 'https://api.uredjenazemlja.hr/services/inspire/cp_wms/wms';

export function GroveMap({
  grove,
  trees = [],
  onTreePress,
  onMapLongPress,
  initialCenter,
  showWmsOverlay = false,
}: GroveMapProps) {
  const [center] = useState<[number, number]>(
    initialCenter ?? [15.87, 43.51]
  );

  const treesGeoJSON: FeatureCollection = {
    type: 'FeatureCollection',
    features: trees.map((tree) => ({
      type: 'Feature',
      id: tree.id,
      geometry: tree.location,
      properties: {
        id: tree.id,
        variety: tree.variety,
        health_status: tree.health_status,
        color: HEALTH_STATUS_COLORS[tree.health_status],
      },
    })),
  };

  return (
    <View style={styles.container}>
      <MapboxGL.MapView
        style={styles.map}
        styleURL={MapboxGL.StyleURL.Satellite}
        onLongPress={(feature: any) => {
          if (onMapLongPress && feature.geometry?.coordinates) {
            onMapLongPress({
              longitude: feature.geometry.coordinates[0],
              latitude: feature.geometry.coordinates[1],
            });
          }
        }}
      >
        <MapboxGL.Camera
          defaultSettings={{
            centerCoordinate: center,
            zoomLevel: 16,
          }}
        />

        {showWmsOverlay && (
          <MapboxGL.RasterSource
            id="dgu-wms"
            tileUrlTemplates={[
              `${DGU_WMS_URL}?SERVICE=WMS&VERSION=1.3.0&REQUEST=GetMap&LAYERS=CP.CadastralParcel&STYLES=&CRS=EPSG:3857&BBOX={bbox-epsg-3857}&WIDTH=256&HEIGHT=256&FORMAT=image/png&TRANSPARENT=true`,
            ]}
            tileSize={256}
          >
            <MapboxGL.RasterLayer
              id="dgu-wms-layer"
              style={{ rasterOpacity: 0.6 }}
            />
          </MapboxGL.RasterSource>
        )}

        {trees.length > 0 && (
          <MapboxGL.ShapeSource
            id="trees"
            shape={treesGeoJSON}
            onPress={(e: any) => {
              const feature = e.features?.[0];
              if (feature && onTreePress) {
                const tree = trees.find((t) => t.id === feature.properties?.id);
                if (tree) onTreePress(tree);
              }
            }}
          >
            <MapboxGL.CircleLayer
              id="trees-circles"
              style={{
                circleRadius: 8,
                circleColor: ['get', 'color'],
                circleStrokeWidth: 2,
                circleStrokeColor: '#FFFFFF',
              }}
            />
          </MapboxGL.ShapeSource>
        )}
      </MapboxGL.MapView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  map: { flex: 1 },
});
