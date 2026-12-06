import { useState } from 'react';
import { View, Text, ScrollView, Pressable, TextInput, StyleSheet, Alert, Platform, ActivityIndicator, FlatList } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Spacing, FontSize } from '../../../lib/constants';
import { useStatsStore } from '../../../stores/stats';
import { useGroveStore } from '../../../stores/grove';
import { useAuthStore } from '../../../stores/auth';
import { getExpenseTypeLabel, getExpenseTypeIcon, getExpenseTypeColor } from '../../../lib/api-stats';
import type { Expense } from '../../../lib/api-stats';

const EXPENSE_TYPES: Expense['expense_type'][] = [
  'product', 'labor', 'equipment', 'service', 'fuel', 'certification', 'other',
];

export default function ExpensesScreen() {
  const { expenses, addExpense, loadExpenses } = useStatsStore();
  const { groves } = useGroveStore();
  const { user } = useAuthStore();
  const orgId = user?.user_metadata?.organization_id ?? '';

  const [showForm, setShowForm] = useState(false);
  const [saving, setSaving] = useState(false);
  const [expenseType, setExpenseType] = useState<Expense['expense_type']>('product');
  const [description, setDescription] = useState('');
  const [amountStr, setAmountStr] = useState('');
  const [groveId, setGroveId] = useState('');
  const [notes, setNotes] = useState('');

  const handleSave = async () => {
    if (!description.trim()) {
      const msg = 'Unesite opis troška.';
      if (Platform.OS === 'web') { alert(msg); } else { Alert.alert('Greška', msg); }
      return;
    }
    const amount = parseFloat(amountStr);
    if (!amount || amount <= 0) {
      const msg = 'Unesite ispravan iznos.';
      if (Platform.OS === 'web') { alert(msg); } else { Alert.alert('Greška', msg); }
      return;
    }

    setSaving(true);
    try {
      await addExpense({
        organization_id: orgId,
        expense_type: expenseType,
        description: description.trim(),
        amount_eur: amount,
        expense_date: new Date().toISOString().split('T')[0],
        grove_id: groveId || undefined,
        notes: notes.trim() || undefined,
      });
      setShowForm(false);
      setDescription('');
      setAmountStr('');
      setGroveId('');
      setNotes('');
      await loadExpenses(orgId);
    } catch (e: any) {
      const msg = e.message || 'Greška pri spremanju.';
      if (Platform.OS === 'web') { alert(msg); } else { Alert.alert('Greška', msg); }
    } finally {
      setSaving(false);
    }
  };

  const totalEur = expenses.reduce((sum, e) => sum + e.amount_eur, 0);

  const renderExpense = ({ item }: { item: Expense }) => (
    <View style={styles.card}>
      <View style={[styles.typeDot, { backgroundColor: getExpenseTypeColor(item.expense_type) }]} />
      <Ionicons name={getExpenseTypeIcon(item.expense_type) as any} size={20} color={getExpenseTypeColor(item.expense_type)} />
      <View style={{ flex: 1 }}>
        <Text style={styles.desc}>{item.description}</Text>
        <Text style={styles.meta}>
          {new Date(item.expense_date).toLocaleDateString('hr-HR')}
          {' · '}{getExpenseTypeLabel(item.expense_type)}
        </Text>
      </View>
      <Text style={styles.amount}>{item.amount_eur.toFixed(2)} €</Text>
    </View>
  );

  return (
    <View style={styles.container}>
      <View style={styles.summaryBar}>
        <Text style={styles.summaryLabel}>Ukupno troškovi</Text>
        <Text style={styles.summaryValue}>{totalEur.toFixed(2)} €</Text>
      </View>

      {!showForm && (
        <Pressable style={styles.addBtn} onPress={() => setShowForm(true)}>
          <Ionicons name="add-circle" size={20} color="#FFF" />
          <Text style={styles.addBtnText}>Novi trošak</Text>
        </Pressable>
      )}

      {showForm && (
        <ScrollView style={styles.formWrap} contentContainerStyle={styles.formContent}>
          <Text style={styles.formTitle}>Novi trošak</Text>

          <Text style={styles.label}>Vrsta</Text>
          <View style={styles.chipRow}>
            {EXPENSE_TYPES.map((t) => (
              <Pressable
                key={t}
                style={[styles.chip, expenseType === t && styles.chipActive]}
                onPress={() => setExpenseType(t)}
              >
                <Ionicons name={getExpenseTypeIcon(t) as any} size={14} color={expenseType === t ? '#FFF' : getExpenseTypeColor(t)} />
                <Text style={[styles.chipText, expenseType === t && styles.chipTextActive]}>
                  {getExpenseTypeLabel(t)}
                </Text>
              </Pressable>
            ))}
          </View>

          <Text style={styles.label}>Opis</Text>
          <TextInput
            style={styles.input}
            value={description}
            onChangeText={setDescription}
            placeholder="Npr. Bakreno sredstvo 5kg"
            placeholderTextColor={Colors.textLight}
          />

          <Text style={styles.label}>Iznos (€)</Text>
          <TextInput
            style={styles.input}
            value={amountStr}
            onChangeText={setAmountStr}
            placeholder="0.00"
            placeholderTextColor={Colors.textLight}
            keyboardType="decimal-pad"
          />

          {groves.length > 0 && (
            <>
              <Text style={styles.label}>Maslinik (opcijski)</Text>
              <View style={styles.chipRow}>
                <Pressable
                  style={[styles.chip, !groveId && styles.chipActive]}
                  onPress={() => setGroveId('')}
                >
                  <Text style={[styles.chipText, !groveId && styles.chipTextActive]}>Općenito</Text>
                </Pressable>
                {groves.map((g) => (
                  <Pressable
                    key={g.id}
                    style={[styles.chip, groveId === g.id && styles.chipActive]}
                    onPress={() => setGroveId(g.id)}
                  >
                    <Text style={[styles.chipText, groveId === g.id && styles.chipTextActive]}>{g.name}</Text>
                  </Pressable>
                ))}
              </View>
            </>
          )}

          <Text style={styles.label}>Bilješke (opcijski)</Text>
          <TextInput
            style={[styles.input, styles.textArea]}
            value={notes}
            onChangeText={setNotes}
            placeholder="Dodatne bilješke..."
            placeholderTextColor={Colors.textLight}
            multiline
            numberOfLines={3}
          />

          <View style={styles.formActions}>
            <Pressable style={styles.cancelBtn} onPress={() => setShowForm(false)}>
              <Text style={styles.cancelText}>Odustani</Text>
            </Pressable>
            <Pressable style={styles.saveBtn} onPress={handleSave} disabled={saving}>
              {saving ? <ActivityIndicator color="#FFF" size="small" /> : (
                <>
                  <Ionicons name="checkmark" size={18} color="#FFF" />
                  <Text style={styles.saveBtnText}>Spremi</Text>
                </>
              )}
            </Pressable>
          </View>
        </ScrollView>
      )}

      <FlatList
        data={expenses}
        keyExtractor={(item) => item.id}
        renderItem={renderExpense}
        contentContainerStyle={styles.list}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Ionicons name="wallet-outline" size={40} color={Colors.textLight} />
            <Text style={styles.emptyText}>Nema troškova</Text>
          </View>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  summaryBar: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    backgroundColor: Colors.surface, padding: Spacing.md, borderBottomWidth: 1, borderBottomColor: Colors.border,
  },
  summaryLabel: { fontSize: FontSize.sm, color: Colors.textSecondary },
  summaryValue: { fontSize: FontSize.xl, fontWeight: '700', color: Colors.text },
  addBtn: {
    flexDirection: 'row', alignItems: 'center', gap: Spacing.xs,
    backgroundColor: Colors.primary, margin: Spacing.md, padding: Spacing.sm,
    borderRadius: 10, justifyContent: 'center',
  },
  addBtnText: { color: '#FFF', fontSize: FontSize.md, fontWeight: '600' },
  formWrap: { maxHeight: 420, backgroundColor: Colors.surface, margin: Spacing.md, borderRadius: 12 },
  formContent: { padding: Spacing.md, gap: Spacing.sm },
  formTitle: { fontSize: FontSize.lg, fontWeight: '600', color: Colors.text },
  label: { fontSize: FontSize.xs, fontWeight: '600', color: Colors.textSecondary, marginTop: Spacing.xs },
  chipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.xs },
  chip: {
    flexDirection: 'row', alignItems: 'center', gap: 4,
    paddingHorizontal: Spacing.sm, paddingVertical: 6,
    borderRadius: 20, borderWidth: 1, borderColor: Colors.border, backgroundColor: Colors.background,
  },
  chipActive: { backgroundColor: Colors.primary, borderColor: Colors.primary },
  chipText: { fontSize: FontSize.xs, color: Colors.text },
  chipTextActive: { color: '#FFF' },
  input: {
    borderWidth: 1, borderColor: Colors.border, borderRadius: 8, padding: Spacing.sm,
    fontSize: FontSize.md, color: Colors.text, backgroundColor: Colors.background,
  },
  textArea: { minHeight: 60, textAlignVertical: 'top' },
  formActions: { flexDirection: 'row', gap: Spacing.sm, marginTop: Spacing.sm },
  cancelBtn: { flex: 1, padding: Spacing.sm, borderRadius: 8, alignItems: 'center', backgroundColor: Colors.border },
  cancelText: { fontSize: FontSize.sm, color: Colors.text },
  saveBtn: {
    flex: 1, flexDirection: 'row', gap: 4, padding: Spacing.sm, borderRadius: 8,
    alignItems: 'center', justifyContent: 'center', backgroundColor: Colors.primary,
  },
  saveBtnText: { color: '#FFF', fontSize: FontSize.sm, fontWeight: '600' },
  list: { padding: Spacing.md, gap: Spacing.xs },
  card: {
    flexDirection: 'row', alignItems: 'center', gap: Spacing.sm,
    backgroundColor: Colors.surface, borderRadius: 10, padding: Spacing.md,
  },
  typeDot: { width: 4, height: 32, borderRadius: 2 },
  desc: { fontSize: FontSize.sm, fontWeight: '600', color: Colors.text },
  meta: { fontSize: FontSize.xs, color: Colors.textSecondary, marginTop: 2 },
  amount: { fontSize: FontSize.md, fontWeight: '700', color: Colors.text },
  empty: { alignItems: 'center', paddingTop: Spacing.xxl, gap: Spacing.sm },
  emptyText: { fontSize: FontSize.sm, color: Colors.textSecondary },
});
