import { useState, useEffect } from 'react';
import { View, Text, TextInput, Pressable, ScrollView, StyleSheet, Alert, Platform, ActivityIndicator } from 'react-native';
import { Stack } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Spacing, FontSize } from '../../../lib/constants';
import { useKnowledgeStore } from '../../../stores/knowledge';
import { useAuthStore } from '../../../stores/auth';
import { getCertTypeLabel, getCertStatusLabel, getCertStatusColor } from '../../../lib/api-knowledge';
import { AuthGuard } from '../../../components/AuthGuard';

const CERT_TYPES = [
  { key: 'organic', label: 'Ekološki', icon: 'leaf' },
  { key: 'pdo', label: 'PDO (ZOI)', icon: 'shield' },
  { key: 'pgi', label: 'PGI (ZOZP)', icon: 'ribbon' },
  { key: 'globalgap', label: 'GlobalGAP', icon: 'globe' },
] as const;

function RegulationContent() {
  const { certifications, oliveRegister, loadCertifications, addCertification, loadOliveRegister, addOliveRegister } = useKnowledgeStore();
  const { user } = useAuthStore();

  const [loading, setLoading] = useState(true);
  const [showCertForm, setShowCertForm] = useState(false);
  const [showRegisterForm, setShowRegisterForm] = useState(false);

  const [certType, setCertType] = useState('organic');
  const [certName, setCertName] = useState('');
  const [certIssuer, setCertIssuer] = useState('');
  const [certNumber, setCertNumber] = useState('');
  const [savingCert, setSavingCert] = useState(false);

  const [regYear, setRegYear] = useState(new Date().getFullYear().toString());
  const [totalTrees, setTotalTrees] = useState('');
  const [productiveTrees, setProductiveTrees] = useState('');
  const [productionKg, setProductionKg] = useState('');
  const [oilStockL, setOilStockL] = useState('');
  const [savingReg, setSavingReg] = useState(false);

  const orgId = user?.user_metadata?.organization_id ?? '';

  useEffect(() => {
    let cancelled = false;
    (async () => {
      await Promise.all([loadCertifications(orgId), loadOliveRegister(orgId)]);
      if (!cancelled) setLoading(false);
    })();
    return () => { cancelled = true; };
  }, [orgId, loadCertifications, loadOliveRegister]);

  const handleSaveCert = async () => {
    if (!certName.trim()) {
      const msg = 'Unesite naziv certifikata';
      if (Platform.OS === 'web') alert(msg);
      else Alert.alert('Greška', msg);
      return;
    }
    setSavingCert(true);
    try {
      await addCertification({
        organization_id: orgId,
        cert_type: certType as any,
        cert_name: certName.trim(),
        issuer: certIssuer.trim() || undefined,
        cert_number: certNumber.trim() || undefined,
        status: 'active',
      });
      setShowCertForm(false);
      setCertName('');
      setCertIssuer('');
      setCertNumber('');
    } catch (e: any) {
      const msg = e.message || 'Greška';
      if (Platform.OS === 'web') alert(msg);
      else Alert.alert('Greška', msg);
    } finally {
      setSavingCert(false);
    }
  };

  const handleSaveRegister = async () => {
    if (!totalTrees) {
      const msg = 'Unesite ukupan broj stabala';
      if (Platform.OS === 'web') alert(msg);
      else Alert.alert('Greška', msg);
      return;
    }
    setSavingReg(true);
    try {
      await addOliveRegister({
        organization_id: orgId,
        reporting_year: parseInt(regYear, 10),
        total_trees: parseInt(totalTrees, 10),
        productive_trees: productiveTrees ? parseInt(productiveTrees, 10) : 0,
        production_kg: productionKg ? parseFloat(productionKg) : undefined,
        oil_stock_liters: oilStockL ? parseFloat(oilStockL) : undefined,
      });
      setShowRegisterForm(false);
      setTotalTrees('');
      setProductiveTrees('');
      setProductionKg('');
      setOilStockL('');
    } catch (e: any) {
      const msg = e.message || 'Greška';
      if (Platform.OS === 'web') alert(msg);
      else Alert.alert('Greška', msg);
    } finally {
      setSavingReg(false);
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
      <Stack.Screen options={{ title: 'Regulativa' }} />

      {/* Certifikati */}
      <View style={styles.sectionHeader}>
        <View style={styles.sectionTitleRow}>
          <Ionicons name="shield-checkmark" size={22} color={Colors.info} />
          <Text style={styles.sectionTitle}>Certifikati</Text>
        </View>
        <Pressable style={styles.addBtn} onPress={() => setShowCertForm(!showCertForm)}>
          <Ionicons name={showCertForm ? 'close' : 'add'} size={20} color={Colors.info} />
        </Pressable>
      </View>

      {showCertForm && (
        <View style={styles.formCard}>
          <View style={styles.chipRow}>
            {CERT_TYPES.map((ct) => (
              <Pressable
                key={ct.key}
                style={[styles.chip, certType === ct.key && styles.chipActive]}
                onPress={() => setCertType(ct.key)}
              >
                <Ionicons name={ct.icon as any} size={12} color={certType === ct.key ? Colors.info : Colors.textSecondary} />
                <Text style={[styles.chipText, certType === ct.key && styles.chipTextActive]}>{ct.label}</Text>
              </Pressable>
            ))}
          </View>
          <TextInput style={styles.input} value={certName} onChangeText={setCertName} placeholder="Naziv certifikata *" />
          <TextInput style={styles.input} value={certIssuer} onChangeText={setCertIssuer} placeholder="Izdavač" />
          <TextInput style={styles.input} value={certNumber} onChangeText={setCertNumber} placeholder="Broj certifikata" />
          <Pressable style={[styles.saveBtn, savingCert && styles.saveBtnDisabled]} onPress={handleSaveCert} disabled={savingCert}>
            <Text style={styles.saveBtnText}>{savingCert ? 'Spremam...' : 'Dodaj certifikat'}</Text>
          </Pressable>
        </View>
      )}

      {certifications.length === 0 ? (
        <View style={styles.emptyCard}>
          <Ionicons name="shield-outline" size={32} color={Colors.textLight} />
          <Text style={styles.emptyText}>Nema certifikata</Text>
        </View>
      ) : (
        certifications.map((cert) => (
          <View key={cert.id} style={styles.certCard}>
            <View style={styles.certHeader}>
              <Text style={styles.certName}>{cert.cert_name}</Text>
              <View style={[styles.statusBadge, { backgroundColor: getCertStatusColor(cert.status) + '20' }]}>
                <Text style={[styles.statusText, { color: getCertStatusColor(cert.status) }]}>
                  {getCertStatusLabel(cert.status)}
                </Text>
              </View>
            </View>
            <Text style={styles.certMeta}>
              {getCertTypeLabel(cert.cert_type)}
              {cert.issuer ? ` · ${cert.issuer}` : ''}
              {cert.cert_number ? ` · ${cert.cert_number}` : ''}
            </Text>
            {cert.expires_at && (
              <Text style={styles.certExpiry}>
                Istječe: {new Date(cert.expires_at).toLocaleDateString('hr-HR')}
              </Text>
            )}
          </View>
        ))
      )}

      {/* Upisnik maslinika */}
      <View style={[styles.sectionHeader, { marginTop: Spacing.lg }]}>
        <View style={styles.sectionTitleRow}>
          <Ionicons name="document-text" size={22} color={Colors.primary} />
          <Text style={styles.sectionTitle}>Upisnik maslinika</Text>
        </View>
        <Pressable style={styles.addBtn} onPress={() => setShowRegisterForm(!showRegisterForm)}>
          <Ionicons name={showRegisterForm ? 'close' : 'add'} size={20} color={Colors.primary} />
        </Pressable>
      </View>

      <Text style={styles.hint}>Prema NN 103/24 — evidencija stabala, proizvodnje i zaliha</Text>

      {showRegisterForm && (
        <View style={styles.formCard}>
          <View style={styles.row}>
            <View style={styles.halfField}>
              <Text style={styles.fieldLabel}>Godina *</Text>
              <TextInput style={styles.input} value={regYear} onChangeText={setRegYear} keyboardType="numeric" />
            </View>
            <View style={styles.halfField}>
              <Text style={styles.fieldLabel}>Ukupno stabala *</Text>
              <TextInput style={styles.input} value={totalTrees} onChangeText={setTotalTrees} placeholder="150" keyboardType="numeric" />
            </View>
          </View>
          <View style={styles.row}>
            <View style={styles.halfField}>
              <Text style={styles.fieldLabel}>Rodnih stabala</Text>
              <TextInput style={styles.input} value={productiveTrees} onChangeText={setProductiveTrees} placeholder="120" keyboardType="numeric" />
            </View>
            <View style={styles.halfField}>
              <Text style={styles.fieldLabel}>Proizvodnja (kg)</Text>
              <TextInput style={styles.input} value={productionKg} onChangeText={setProductionKg} placeholder="2500" keyboardType="numeric" />
            </View>
          </View>
          <Text style={styles.fieldLabel}>Zalihe ulja (L)</Text>
          <TextInput style={styles.input} value={oilStockL} onChangeText={setOilStockL} placeholder="350" keyboardType="numeric" />
          <Pressable style={[styles.saveBtn, styles.saveBtnPrimary, savingReg && styles.saveBtnDisabled]} onPress={handleSaveRegister} disabled={savingReg}>
            <Text style={styles.saveBtnText}>{savingReg ? 'Spremam...' : 'Spremi unos'}</Text>
          </Pressable>
        </View>
      )}

      {oliveRegister.length === 0 ? (
        <View style={styles.emptyCard}>
          <Ionicons name="document-text-outline" size={32} color={Colors.textLight} />
          <Text style={styles.emptyText}>Nema unosa u upisniku</Text>
        </View>
      ) : (
        oliveRegister.map((reg) => (
          <View key={reg.id} style={styles.regCard}>
            <Text style={styles.regYear}>{reg.reporting_year}</Text>
            <View style={styles.regStats}>
              <View style={styles.regStat}>
                <Text style={styles.regStatValue}>{reg.total_trees}</Text>
                <Text style={styles.regStatLabel}>stabala</Text>
              </View>
              <View style={styles.regStat}>
                <Text style={styles.regStatValue}>{reg.productive_trees}</Text>
                <Text style={styles.regStatLabel}>rodnih</Text>
              </View>
              {reg.production_kg != null && (
                <View style={styles.regStat}>
                  <Text style={styles.regStatValue}>{reg.production_kg}</Text>
                  <Text style={styles.regStatLabel}>kg</Text>
                </View>
              )}
              {reg.oil_stock_liters != null && (
                <View style={styles.regStat}>
                  <Text style={styles.regStatValue}>{reg.oil_stock_liters}</Text>
                  <Text style={styles.regStatLabel}>L ulja</Text>
                </View>
              )}
            </View>
            {reg.submitted_at && (
              <Text style={styles.regSubmitted}>
                Predano: {new Date(reg.submitted_at).toLocaleDateString('hr-HR')}
              </Text>
            )}
          </View>
        ))
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  content: { padding: Spacing.md, paddingBottom: Spacing.xxl },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: Spacing.sm },
  sectionTitleRow: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm },
  sectionTitle: { fontSize: FontSize.lg, fontWeight: '700', color: Colors.text },
  hint: { fontSize: FontSize.xs, color: Colors.textLight, marginBottom: Spacing.sm },
  addBtn: { padding: Spacing.xs },
  formCard: { backgroundColor: Colors.surface, borderRadius: 12, padding: Spacing.md, marginBottom: Spacing.md, gap: Spacing.sm },
  input: {
    backgroundColor: Colors.background, borderWidth: 1, borderColor: Colors.border,
    borderRadius: 8, padding: Spacing.sm, fontSize: FontSize.sm, color: Colors.text,
  },
  row: { flexDirection: 'row', gap: Spacing.sm },
  halfField: { flex: 1 },
  fieldLabel: { fontSize: FontSize.xs, fontWeight: '600', color: Colors.textSecondary, marginBottom: 2 },
  chipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.xs },
  chip: {
    flexDirection: 'row', alignItems: 'center', gap: 4,
    paddingHorizontal: Spacing.sm, paddingVertical: 4,
    borderRadius: 16, borderWidth: 1, borderColor: Colors.border, backgroundColor: Colors.background,
  },
  chipActive: { borderColor: Colors.info, backgroundColor: '#E3F2FD' },
  chipText: { fontSize: FontSize.xs, color: Colors.textSecondary },
  chipTextActive: { color: Colors.info, fontWeight: '600' },
  saveBtn: {
    backgroundColor: Colors.info, borderRadius: 8, padding: Spacing.sm, alignItems: 'center',
  },
  saveBtnPrimary: { backgroundColor: Colors.primary },
  saveBtnDisabled: { opacity: 0.6 },
  saveBtnText: { color: '#FFFFFF', fontSize: FontSize.sm, fontWeight: '600' },
  emptyCard: {
    backgroundColor: Colors.surface, borderRadius: 12, padding: Spacing.xl,
    alignItems: 'center', gap: Spacing.sm, marginBottom: Spacing.sm,
  },
  emptyText: { fontSize: FontSize.sm, color: Colors.textSecondary },
  certCard: {
    backgroundColor: Colors.surface, borderRadius: 10, padding: Spacing.md, marginBottom: Spacing.xs,
  },
  certHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  certName: { fontSize: FontSize.md, fontWeight: '600', color: Colors.text, flex: 1 },
  statusBadge: { borderRadius: 4, paddingHorizontal: 6, paddingVertical: 2 },
  statusText: { fontSize: 10, fontWeight: '700' },
  certMeta: { fontSize: FontSize.xs, color: Colors.textSecondary, marginTop: 4 },
  certExpiry: { fontSize: FontSize.xs, color: Colors.warning, marginTop: 2 },
  regCard: {
    backgroundColor: Colors.surface, borderRadius: 10, padding: Spacing.md, marginBottom: Spacing.xs,
  },
  regYear: { fontSize: FontSize.lg, fontWeight: '700', color: Colors.primary, marginBottom: Spacing.xs },
  regStats: { flexDirection: 'row', gap: Spacing.lg },
  regStat: { alignItems: 'center' },
  regStatValue: { fontSize: FontSize.md, fontWeight: '700', color: Colors.text },
  regStatLabel: { fontSize: FontSize.xs, color: Colors.textSecondary },
  regSubmitted: { fontSize: FontSize.xs, color: Colors.success, marginTop: Spacing.xs },
});

export default function RegulationScreen() {
  return (
    <AuthGuard>
      <RegulationContent />
    </AuthGuard>
  );
}
