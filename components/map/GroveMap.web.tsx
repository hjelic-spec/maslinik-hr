import { useEffect, useRef, useState } from 'react';
import { View, StyleSheet } from 'react-native';
import mapboxgl from 'mapbox-gl';
import 'mapbox-gl/dist/mapbox-gl.css';
import type { Tree, Grove } from '../../lib/types';
import { HEALTH_STATUS_COLORS } from '../../lib/types';

const MAPBOX_TOKEN = process.env.EXPO_PUBLIC_MAPBOX_TOKEN ?? '';
mapboxgl.accessToken = MAPBOX_TOKEN;

const DGU_WMS_URL = 'https://api.uredjenazemlja.hr/services/inspire/cp_wms/wms';

interface GroveMapProps {
  grove?: Grove;
  trees?: Tree[];
  onTreePress?: (tree: Tree) => void;
  onMapLongPress?: (coords: { longitude: number; latitude: number }) => void;
  initialCenter?: [number, number];
  showWmsOverlay?: boolean;
}

export function GroveMap({
  grove,
  trees = [],
  onTreePress,
  onMapLongPress,
  initialCenter,
  showWmsOverlay = false,
}: GroveMapProps) {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<mapboxgl.Map | null>(null);
  const [loaded, setLoaded] = useState(false);
  const center: [number, number] = initialCenter ?? [15.87, 43.51];

  useEffect(() => {
    if (!mapContainerRef.current || mapRef.current) return;

    const map = new mapboxgl.Map({
      container: mapContainerRef.current,
      style: 'mapbox://styles/mapbox/satellite-streets-v12',
      center,
      zoom: 16,
    });

    map.addControl(new mapboxgl.NavigationControl(), 'top-right');

    map.on('load', () => {
      mapRef.current = map;
      setLoaded(true);
    });

    map.on('contextmenu', (e) => {
      if (onMapLongPress) {
        onMapLongPress({ longitude: e.lngLat.lng, latitude: e.lngLat.lat });
      }
    });

    return () => {
      map.remove();
      mapRef.current = null;
    };
  }, []);

  useEffect(() => {
    const map = mapRef.current;
    if (!map || !loaded) return;

    if (showWmsOverlay && !map.getSource('dgu-wms')) {
      map.addSource('dgu-wms', {
        type: 'raster',
        tiles: [
          `${DGU_WMS_URL}?SERVICE=WMS&VERSION=1.3.0&REQUEST=GetMap&LAYERS=CP.CadastralParcel&STYLES=&CRS=EPSG:3857&BBOX={bbox-epsg-3857}&WIDTH=256&HEIGHT=256&FORMAT=image/png&TRANSPARENT=true`,
        ],
        tileSize: 256,
      });
      map.addLayer({
        id: 'dgu-wms-layer',
        type: 'raster',
        source: 'dgu-wms',
        paint: { 'raster-opacity': 0.6 },
      });
    }
  }, [loaded, showWmsOverlay]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map || !loaded) return;

    const sourceId = 'trees-source';
    const layerId = 'trees-circles';

    const geojson: GeoJSON.FeatureCollection = {
      type: 'FeatureCollection',
      features: trees
        .filter((t) => t.location)
        .map((tree) => ({
          type: 'Feature' as const,
          geometry: tree.location!,
          properties: {
            id: tree.id,
            variety: tree.variety,
            health_status: tree.health_status,
            color: HEALTH_STATUS_COLORS[tree.health_status],
          },
        })),
    };

    if (map.getSource(sourceId)) {
      (map.getSource(sourceId) as mapboxgl.GeoJSONSource).setData(geojson);
    } else {
      map.addSource(sourceId, { type: 'geojson', data: geojson });
      map.addLayer({
        id: layerId,
        type: 'circle',
        source: sourceId,
        paint: {
          'circle-radius': 8,
          'circle-color': ['get', 'color'],
          'circle-stroke-width': 2,
          'circle-stroke-color': '#FFFFFF',
        },
      });

      map.on('click', layerId, (e) => {
        if (!onTreePress || !e.features?.length) return;
        const featureId = e.features[0].properties?.id;
        const tree = trees.find((t) => t.id === featureId);
        if (tree) onTreePress(tree);
      });

      map.on('mouseenter', layerId, () => {
        map.getCanvas().style.cursor = 'pointer';
      });
      map.on('mouseleave', layerId, () => {
        map.getCanvas().style.cursor = '';
      });
    }
  }, [loaded, trees]);

  return (
    <View style={styles.container}>
      <div ref={mapContainerRef} style={{ width: '100%', height: '100%' }} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, minHeight: 300 },
});
