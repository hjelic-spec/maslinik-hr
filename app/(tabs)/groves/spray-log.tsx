import { useState, useEffect } from 'react';
import { View, Text, TextInput, Pressable, ScrollView, StyleSheet, Alert, Platform, ActivityIndicator } from 'react-native';
import { useLocalSearchParams, useRouter, Stack } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Spacing, FontSize } from '../../../lib/constants';
import { useIPMStore } from '../../../stores/ipm';
import { useAuthStore } from '../../../stores/auth';
import { calculateWithdrawalDate } from '../../../lib/api-ipm';
import type { PlantProtectionProduct } from '../../../lib/api-ipm';

export default function SprayLogScreen() {
  const { groveId, treeId } = useLocalSearchParams<{ groveId: string; treeId?: string }>();
  const router = useRouter();
  const { products, loadProducts, addSprayLog } = useIPMStore();
  const { user } = useAuthStore();

  const [selectedProduct, setSelectedProduct] = useState<PlantProtectionProduct | null>(null);
  const [productName, setProductName] = useState('');
  const [dosePerHa, setDosePerHa] = useState('');
  const [waterVolume, setWaterVolume] = useState('');
  const [weatherConditions, setWeatherConditions] = useState('');
  const [notes, setNotes] = useState('');
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      await loadProducts();
      if (!cancelled) setLoading(false);
    })();
    return () => { cancelled = true; };
  }, [loadProducts]);

  const withdrawalDate = selectedProduct
    ? calculateWithdrawalDate(new Date().toISOString(), selectedProduct.withdrawal_days)
    : null;

  const handleSelectProduct = (p: PlantProtectionProduct) => {
    setSelectedProduct(p);
    setProductName(p.name);
  };

  const handleSave = async () => {
    if (!productName.trim()) {
      const msg = 'Unesite naziv sredstva';
      if (Platform.OS === 'web') alert(msg);
      else Alert.alert('Greška', msg);
      return;
    }

    setSaving(true);
    try {
      const now = new Date().toISOString();
      await addSprayLog({
        organization_id: user?.user_metadata?.organization_id,
        grove_id: groveId,
        tree_id: treeId,
        product_id: selectedProduct?.id,
        product_name: productName.trim(),
        active_substance: selectedProduct?.active_substance,
        dose_per_ha: dosePerHa.trim() || undefined,
        water_volume_l: waterVolume ? parseFloat(waterVolume) : undefined,
        sprayed_at: now,
        withdrawal_days: selectedProduct?.withdrawal_days,
        withdrawal_until: selectedProduct
          ? calculateWithdrawalDate(now, selectedProduct.withdrawal_days).toISOString()
          : undefined,
        weather_conditions: weatherConditions.trim() || undefined,
        notes: notes.trim() || undefined,
      });
      router.back();
    } catch (e: any) {
      const msg = e.message || 'Greška pri spremanju';
      if (Platform.OS === 'web') alert(msg);
      else Alert.alert('Greška', msg);
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={Colors.primary} />
      </View>
    );
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Stack.Screen options={{ title: 'Tretiranje' }} />

      <View style={styles.header}>
        <Ionicons name="water" size={28} color={Colors.info} />
        <Text style={styles.headerTitle}>Evidencija tretiranja</Text>
      </View>

      <Text style={styles.label}>Sredstvo za zaštitu bilja</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.productScroll}>
        {products.map((p) => (
          <Pressable
            key={p.id}
            style={[styles.productCard, selectedProduct?.id === p.id && styles.productCardActive]}
            onPress={() => handleSelectProduct(p)}
          >
            <Text style={[styles.productName, selectedProduct?.id === p.id && styles.productNameActive]}>
              {p.name}
            </Text>
            <Text style={styles.productSub}>{p.active_substance}</Text>
            <View style={styles.productMeta}>
              <Text style={styles.productMetaText}>Karenca: {p.withdrawal_days} dana</Text>
              {p.is_organic_allowed && (
                <View style={styles.orgBadge}>
                  <Text style={styles.orgBadgeText}>EKO</Text>
                </View>
              )}
            </View>
          </Pressable>
        ))}
      </ScrollView>

      <Text style={styles.label}>Naziv sredstva *</Text>
      <TextInput
        style={styles.input}
        value={productName}
        onChangeText={setProductName}
        placeholder="Naziv sredstva za zaštitu"
      />

      {selectedProduct && (
        <View style={styles.karencaCard}>
          <Ionicons name="time" size={20} color={Colors.warning} />
          <View style={{ flex: 1 }}>
            <Text style={styles.karencaTitle}>
              Karenca: {selectedProduct.withdrawal_days} dana
            </Text>
            <Text style={styles.karencaText}>
              Berba dozvoljena od: {withdrawalDate?.toLocaleDateString('hr-HR')}
            </Text>
          </View>
        </View>
      )}

      <View style={styles.row}>
        <View style={styles.halfField}>
          <Text style={styles.label}>Doza po ha</Text>
          <TextInput
            style={styles.input}
            value={dosePerHa}
            onChangeText={setDosePerHa}
            placeholder="npr. 1.5 L/ha"
          />
        </View>
        <View style={styles.halfField}>
          <Text style={styles.label}>Utrošak vode (L)</Text>
          <TextInput
            style={styles.input}
            value={waterVolume}
            onChangeText={setWaterVolume}
            placeholder="500"
            keyboardType="numeric"
          />
        </View>
      </View>

      <Text style={styles.label}>Vremenske prilike</Text>
      <TextInput
        style={styles.input}
        value={weatherConditions}
        onChangeText={setWeatherConditions}
        placeholder="npr. sunčano, bez vjetra, 22°C"
      />

      <Text style={styles.label}>Bilješke</Text>
      <TextInput
        style={[styles.input, styles.textArea]}
        value={notes}
        onChangeText={setNotes}
        placeholder="Dodatne napomene..."
        multiline
        numberOfLines={3}
      />

      <Pressable
        style={[styles.saveButton, saving && styles.saveButtonDisabled]}
        onPress={handleSave}
        disabled={saving}
      >
        <Text style={styles.saveButtonText}>
          {saving ? 'Spremam...' : 'Spremi tretiranje'}
        </Text>
      </Pressable>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  content: { padding: Spacing.md },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  header: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm, marginBottom: Spacing.md },
  headerTitle: { fontSize: FontSize.xl, fontWeight: '700', color: Colors.text },
  label: { fontSize: FontSize.sm, fontWeight: '600', color: Colors.text, marginTop: Spacing.md, marginBottom: Spacing.xs },
  input: {
    backgroundColor: Colors.surface, borderWidth: 1, borderColor: Colors.border,
    borderRadius: 8, padding: Spacing.md, fontSize: FontSize.md, color: Colors.text,
  },
  textArea: { minHeight: 80, textAlignVertical: 'top' },
  row: { flexDirection: 'row', gap: Spacing.sm },
  halfField: { flex: 1 },
  productScroll: { marginVertical: Spacing.sm },
  productCard: {
    width: 160, backgroundColor: Colors.surface, borderRadius: 12,
    padding: Spacing.md, marginRight: Spacing.sm, borderWidth: 1, borderColor: Colors.border,
  },
  productCardActive: { borderColor: Colors.info, borderWidth: 2 },
  productName: { fontSize: FontSize.sm, fontWeight: '600', color: Colors.text },
  productNameActive: { color: Colors.info },
  productSub: { fontSize: FontSize.xs, color: Colors.textSecondary, marginTop: 2 },
  productMeta: { flexDirection: 'row', alignItems: 'center', gap: Spacing.xs, marginTop: Spacing.sm },
  productMetaText: { fontSize: FontSize.xs, color: Colors.textLight },
  orgBadge: { backgroundColor: '#E8F5E9', borderRadius: 4, paddingHorizontal: 6, paddingVertical: 2 },
  orgBadgeText: { fontSize: 10, fontWeight: '700', color: Colors.success },
  karencaCard: {
    flexDirection: 'row', alignItems: 'center', gap: Spacing.sm,
    backgroundColor: '#FFF8E1', borderRadius: 12, padding: Spacing.md, marginTop: Spacing.sm,
  },
  karencaTitle: { fontSize: FontSize.sm, fontWeight: '700', color: Colors.warning },
  karencaText: { fontSize: FontSize.sm, color: Colors.text, marginTop: 2 },
  saveButton: {
    backgroundColor: Colors.info, borderRadius: 8, padding: Spacing.md,
    alignItems: 'center', marginTop: Spacing.lg, marginBottom: Spacing.xxl,
  },
  saveButtonDisabled: { opacity: 0.6 },
  saveButtonText: { color: '#FFFFFF', fontSize: FontSize.md, fontWeight: '600' },
});
