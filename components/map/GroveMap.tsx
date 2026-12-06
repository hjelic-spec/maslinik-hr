import { View } from 'react-native';
import type { Tree, Grove } from '../../lib/types';

interface GroveMapProps {
  grove?: Grove;
  trees?: Tree[];
  onTreePress?: (tree: Tree) => void;
  onMapLongPress?: (coords: { longitude: number; latitude: number }) => void;
  initialCenter?: [number, number];
  showWmsOverlay?: boolean;
}

export function GroveMap(_props: GroveMapProps) {
  return <View />;
}
