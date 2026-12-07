import { useState, useRef } from 'react';
import { View, Text, Pressable, ScrollView, StyleSheet, Platform } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Spacing, FontSize } from '../../../lib/constants';
import { useGroveStore } from '../../../stores/grove';
import { getUserOrganizationId } from '../../../lib/api';

interface ParsedRow {
  name: string;
  latitude?: number;
  longitude?: number;
  altitude_m?: number;
  area_ha?: number;
  soil_type?: string;
  notes?: string;
}

type FileFormat = 'csv' | 'geojson' | 'kml';

function detectFormat(name: string, text: string): FileFormat {
  const ext = name.split('.').pop()?.toLowerCase();
  if (ext === 'geojson' || ext === 'json') return 'geojson';
  if (ext === 'kml' || ext === 'kmz') return 'kml';
  if (text.trim().startsWith('{') || text.trim().startsWith('[')) return 'geojson';
  if (text.trim().startsWith('<?xml') || text.trim().startsWith('<kml')) return 'kml';
  return 'csv';
}

function parseCSV(text: string): ParsedRow[] {
  const lines = text.trim().split('\n');
  if (lines.length < 2) return [];

  const headerLine = lines[0].toLowerCase().replace(/["\s]/g, '');
  const sep = headerLine.includes(';') ? ';' : ',';
  const headers = lines[0].split(sep).map((h) => h.trim().replace(/^"|"$/g, '').toLowerCase());

  const findCol = (names: string[]) => headers.findIndex((h) => names.some((n) => h.includes(n)));

  const nameIdx = findCol(['naziv', 'name', 'maslinik', 'ime']);
  const latIdx = findCol(['lat', 'širina', 'sirina', 'latitude']);
  const lngIdx = findCol(['lng', 'lon', 'dužina', 'duzina', 'longitude']);
  const altIdx = findCol(['nadmorsk', 'altitude', 'visina', 'alt']);
  const areaIdx = findCol(['površ', 'povrs', 'area', 'ha', 'hectar']);
  const soilIdx = findCol(['tlo', 'soil', 'zemlja']);
  const notesIdx = findCol(['bilješ', 'biljes', 'notes', 'napomena']);

  if (nameIdx === -1) return [];

  return lines.slice(1).map((line) => {
    const cols = line.split(sep).map((c) => c.trim().replace(/^"|"$/g, ''));
    return {
      name: cols[nameIdx] || '',
      latitude: latIdx >= 0 ? parseFloat(cols[latIdx]) || undefined : undefined,
      longitude: lngIdx >= 0 ? parseFloat(cols[lngIdx]) || undefined : undefined,
      altitude_m: altIdx >= 0 ? parseFloat(cols[altIdx]) || undefined : undefined,
      area_ha: areaIdx >= 0 ? parseFloat(cols[areaIdx]) || undefined : undefined,
      soil_type: soilIdx >= 0 ? cols[soilIdx] || undefined : undefined,
      notes: notesIdx >= 0 ? cols[notesIdx] || undefined : undefined,
    };
  }).filter((r) => r.name.trim().length > 0);
}

function getCentroid(coords: number[][]): { lat: number; lng: number } | null {
  if (!coords || coords.length === 0) return null;
  let latSum = 0, lngSum = 0;
  for (const c of coords) {
    lngSum += c[0];
    latSum += c[1];
  }
  return { lat: latSum / coords.length, lng: lngSum / coords.length };
}

function parseGeoJSON(text: string): ParsedRow[] {
  try {
    const geo = JSON.parse(text);
    const features = geo.type === 'FeatureCollection' ? geo.features :
      geo.type === 'Feature' ? [geo] : [];

    return features.map((f: any, i: number) => {
      const props = f.properties || {};
      const geom = f.geometry;

      let lat: number | undefined;
      let lng: number | undefined;

      if (geom?.type === 'Point') {
        lng = geom.coordinates[0];
        lat = geom.coordinates[1];
      } else if (geom?.type === 'Polygon') {
        const c = getCentroid(geom.coordinates[0]);
        if (c) { lat = c.lat; lng = c.lng; }
      } else if (geom?.type === 'MultiPolygon') {
        const c = getCentroid(geom.coordinates[0][0]);
        if (c) { lat = c.lat; lng = c.lng; }
      }

      const name = props.name || props.Name || props.naziv || props.NAME || `Objekt ${i + 1}`;

      return {
        name,
        latitude: lat,
        longitude: lng,
        altitude_m: props.altitude || props.elevation || props.altitude_m || undefined,
        area_ha: props.area_ha || props.area || props.površina || undefined,
        soil_type: props.soil_type || props.tlo || undefined,
        notes: props.description || props.notes || props.bilješke || undefined,
      };
    }).filter((r: ParsedRow) => r.name.trim().length > 0);
  } catch {
    return [];
  }
}

function parseKML(text: string): ParsedRow[] {
  try {
    const parser = new DOMParser();
    const doc = parser.parseFromString(text, 'text/xml');
    const placemarks = doc.querySelectorAll('Placemark');
    const rows: ParsedRow[] = [];

    placemarks.forEach((pm, i) => {
      const name = pm.querySelector('name')?.textContent?.trim() || `Objekt ${i + 1}`;
      const desc = pm.querySelector('description')?.textContent?.trim();

      let lat: number | undefined;
      let lng: number | undefined;

      const point = pm.querySelector('Point coordinates');
      if (point) {
        const parts = point.textContent?.trim().split(',');
        if (parts && parts.length >= 2) {
          lng = parseFloat(parts[0]);
          lat = parseFloat(parts[1]);
        }
      }

      if (!lat || !lng) {
        const poly = pm.querySelector('Polygon outerBoundaryIs LinearRing coordinates');
        if (poly) {
          const coordText = poly.textContent?.trim() || '';
          const coords = coordText.split(/\s+/).map((c) => {
            const p = c.split(',');
            return [parseFloat(p[0]), parseFloat(p[1])];
          }).filter((c) => !isNaN(c[0]) && !isNaN(c[1]));
          const centroid = getCentroid(coords);
          if (centroid) { lat = centroid.lat; lng = centroid.lng; }
        }
      }

      rows.push({
        name,
        latitude: lat && !isNaN(lat) ? lat : undefined,
        longitude: lng && !isNaN(lng) ? lng : undefined,
        notes: desc || undefined,
      });
    });

    return rows.filter((r) => r.name.trim().length > 0);
  } catch {
    return [];
  }
}

function parseFile(text: string, fileName: string): { rows: ParsedRow[]; format: FileFormat } {
  const format = detectFormat(fileName, text);
  let rows: ParsedRow[];
  switch (format) {
    case 'geojson': rows = parseGeoJSON(text); break;
    case 'kml': rows = parseKML(text); break;
    default: rows = parseCSV(text); break;
  }
  return { rows, format };
}

export default function ImportScreen() {
  const router = useRouter();
  const { addGrove } = useGroveStore();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [rows, setRows] = useState<ParsedRow[]>([]);
  const [fileName, setFileName] = useState('');
  const [fileFormat, setFileFormat] = useState<FileFormat>('csv');
  const [importing, setImporting] = useState(false);
  const [result, setResult] = useState<{ success: number; failed: number } | null>(null);

  const handleFile = (text: string, name: string) => {
    setFileName(name);
    const { rows: parsed, format } = parseFile(text, name);
    setRows(parsed);
    setFileFormat(format);
    setResult(null);
  };

  const handleWebUpload = () => {
    if (Platform.OS !== 'web') return;
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.csv,.txt,.geojson,.json,.kml';
    input.onchange = (e: any) => {
      const file = e.target.files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => handleFile(reader.result as string, file.name);
      reader.readAsText(file);
    };
    input.click();
  };

  const handleImport = async () => {
    if (rows.length === 0) return;
    setImporting(true);
    let success = 0;
    let failed = 0;

    try {
      const orgId = await getUserOrganizationId();
      if (!orgId) throw new Error('Nema organizacije');

      for (const row of rows) {
        try {
          await addGrove({
            organization_id: orgId,
            name: row.name,
            altitude_m: row.altitude_m,
            area_m2: row.area_ha ? row.area_ha * 10000 : undefined,
            soil_type: row.soil_type,
            notes: row.notes,
            centroid: row.latitude && row.longitude
              ? { type: 'Point', coordinates: [row.longitude, row.latitude] }
              : undefined,
          });
          success++;
        } catch {
          failed++;
        }
      }

      setResult({ success, failed });
    } catch (e: any) {
      alert(e.message || 'Greška pri importu');
    } finally {
      setImporting(false);
    }
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.title}>Import maslinika iz datoteke</Text>
      <Text style={styles.subtitle}>
        Učitajte datoteku s popisom maslinika. Podržani formati: CSV, GeoJSON i KML.
      </Text>

      <View style={styles.uploadArea}>
        <Pressable style={styles.uploadBtn} onPress={handleWebUpload}>
          <Ionicons name="cloud-upload-outline" size={32} color={Colors.primary} />
          <Text style={styles.uploadText}>
            {fileName ? `${fileName} (${fileFormat.toUpperCase()})` : 'Odaberite datoteku'}
          </Text>
          <Text style={styles.uploadHint}>Podržani formati: CSV, GeoJSON, KML</Text>
        </Pressable>
      </View>

      <View style={styles.templateSection}>
        <Text style={styles.templateTitle}>Primjer CSV:</Text>
        <View style={styles.codeBlock}>
          <Text style={styles.codeText}>
            naziv;latitude;longitude;nadmorska_visina;površina_ha{'\n'}
            Maslinik Vrsar;45.1234;13.5678;120;2.5{'\n'}
            Maslinik Rovinj;45.0789;13.6234;80;1.8
          </Text>
        </View>

        <Text style={[styles.templateTitle, { marginTop: 16 }]}>Primjer GeoJSON:</Text>
        <View style={styles.codeBlock}>
          <Text style={styles.codeText}>
            {'{ "type": "FeatureCollection", "features": ['}{'\n'}
            {'  { "type": "Feature",'}{'\n'}
            {'    "properties": { "name": "Maslinik Vrsar" },'}{'\n'}
            {'    "geometry": { "type": "Point",'}{'\n'}
            {'      "coordinates": [13.5678, 45.1234] }}'}{'\n'}
            {'] }'}
          </Text>
        </View>

        <Text style={[styles.templateTitle, { marginTop: 16 }]}>KML:</Text>
        <Text style={styles.uploadHint}>
          Izvezite iz Google Earth, QGIS ili drugog GIS alata. Podržani su Point i Polygon geometrije.
        </Text>
      </View>

      {rows.length > 0 && (
        <View style={styles.previewSection}>
          <Text style={styles.previewTitle}>
            Pronađeno {rows.length} maslinika za import:
          </Text>
          <View style={styles.table}>
            <View style={styles.tableHeader}>
              <Text style={[styles.th, { flex: 2 }]}>Naziv</Text>
              <Text style={styles.th}>Lat</Text>
              <Text style={styles.th}>Lng</Text>
              <Text style={styles.th}>Visina</Text>
              <Text style={styles.th}>Površina</Text>
              <Text style={styles.th}>Tlo</Text>
            </View>
            {rows.map((row, i) => (
              <View key={i} style={styles.tableRow}>
                <Text style={[styles.td, { flex: 2 }]}>{row.name}</Text>
                <Text style={styles.td}>{row.latitude?.toFixed(4) ?? '—'}</Text>
                <Text style={styles.td}>{row.longitude?.toFixed(4) ?? '—'}</Text>
                <Text style={styles.td}>{row.altitude_m ?? '—'}</Text>
                <Text style={styles.td}>{row.area_ha ?? '—'}</Text>
                <Text style={styles.td}>{row.soil_type ?? '—'}</Text>
              </View>
            ))}
          </View>

          <Pressable
            style={[styles.importBtn, importing && styles.importBtnDisabled]}
            onPress={handleImport}
            disabled={importing}
          >
            <Ionicons name="checkmark-circle-outline" size={20} color="#FFF" />
            <Text style={styles.importBtnText}>
              {importing ? 'Importiram...' : `Importiraj ${rows.length} maslinika`}
            </Text>
          </Pressable>
        </View>
      )}

      {result && (
        <View style={[styles.resultCard, result.failed > 0 ? styles.resultWarning : styles.resultSuccess]}>
          <Ionicons
            name={result.failed > 0 ? 'warning-outline' : 'checkmark-circle'}
            size={24}
            color={result.failed > 0 ? Colors.warning : Colors.success}
          />
          <Text style={styles.resultText}>
            Uspješno importirano: {result.success}
            {result.failed > 0 ? `, neuspjelo: ${result.failed}` : ''}
          </Text>
          <Pressable style={styles.goBtn} onPress={() => router.push('/groves')}>
            <Text style={styles.goBtnText}>Prikaži maslinike →</Text>
          </Pressable>
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  content: { padding: 32, maxWidth: 900 },
  title: { fontSize: 24, fontWeight: '700', color: Colors.text, marginBottom: 8 },
  subtitle: { fontSize: 15, color: Colors.textSecondary, lineHeight: 22, marginBottom: 24 },

  uploadArea: { marginBottom: 24 },
  uploadBtn: {
    borderWidth: 2,
    borderColor: Colors.border,
    borderStyle: 'dashed',
    borderRadius: 12,
    padding: 32,
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#FFF',
  },
  uploadText: { fontSize: 15, fontWeight: '500', color: Colors.text },
  uploadHint: { fontSize: 12, color: Colors.textSecondary },

  templateSection: { marginBottom: 24 },
  templateTitle: { fontSize: 14, fontWeight: '600', color: Colors.textSecondary, marginBottom: 8 },
  codeBlock: {
    backgroundColor: '#1A1A1A',
    borderRadius: 8,
    padding: 16,
  },
  codeText: { fontSize: 13, color: '#E0E0E0', fontFamily: 'monospace' },

  previewSection: { marginBottom: 24 },
  previewTitle: { fontSize: 16, fontWeight: '600', color: Colors.text, marginBottom: 12 },
  table: { backgroundColor: '#FFF', borderRadius: 8, overflow: 'hidden' },
  tableHeader: {
    flexDirection: 'row',
    backgroundColor: Colors.background,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  th: { flex: 1, fontSize: 12, fontWeight: '600', color: Colors.textSecondary },
  tableRow: {
    flexDirection: 'row',
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  td: { flex: 1, fontSize: 14, color: Colors.text },

  importBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: Colors.primary,
    padding: 14,
    borderRadius: 8,
    marginTop: 16,
  },
  importBtnDisabled: { opacity: 0.6 },
  importBtnText: { fontSize: 15, fontWeight: '600', color: '#FFF' },

  resultCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 16,
    borderRadius: 8,
    marginBottom: 24,
  },
  resultSuccess: { backgroundColor: '#E8F5E9' },
  resultWarning: { backgroundColor: '#FFF3E0' },
  resultText: { flex: 1, fontSize: 14, color: Colors.text },
  goBtn: { paddingVertical: 4 },
  goBtnText: { fontSize: 14, fontWeight: '600', color: Colors.primary },
});
