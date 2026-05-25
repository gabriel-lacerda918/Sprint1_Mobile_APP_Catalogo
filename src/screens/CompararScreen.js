import { useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  Modal, TextInput, Alert, KeyboardAvoidingView, Platform,
} from 'react-native';
import { FORD_RAPTOR_SPECS, CATEGORIAS } from '../data/raptorSpecs';
import { addExtraSpec, updateVehicleTechnical, getVehicle } from '../firebase/vehicleService';
import AppButton from '../components/AppButton';

// Normaliza valor para comparação
function normalize(val) {
  if (val === 'X' || val === 'x' || val === true || val === 1 || val === '1') return 'X';
  if (val === 0 || val === '0' || val === false || val === '' || val === null || val === undefined) return 0;
  return val;
}

function SpecRow({ label, raptorVal, rivalVal, isExtra }) {
  const rNorm = normalize(raptorVal);
  const vNorm = normalize(rivalVal);

  let status = 'neutral';
  if (rNorm === 'X' && vNorm === 'X') status = 'match';
  else if (rNorm === 'X' && vNorm !== 'X') status = 'missing';
  else if (rNorm !== 'X' && vNorm === 'X') status = 'extra';
  else if (typeof rNorm === 'number' && typeof vNorm === 'number') {
    if (vNorm > rNorm) status = 'extra';
    else if (vNorm < rNorm) status = 'missing';
    else status = 'match';
  }

  const icons = { match: '✅', missing: '❌', extra: '⭐', neutral: '➖' };
  const colors = { match: '#D1FAE5', missing: '#FEE2E2', extra: '#FEF9C3', neutral: '#F9FAFB' };
  const textColors = { match: '#065F46', missing: '#991B1B', extra: '#92400E', neutral: '#374151' };

  return (
    <View style={[styles.specRow, { backgroundColor: colors[status] }, isExtra && styles.extraRow]}>
      <View style={styles.specLabelWrap}>
        <Text style={[styles.specLabel, { color: textColors[status] }]}>{label}</Text>
        {isExtra && <Text style={styles.extraBadge}>EXTRA</Text>}
      </View>
      <View style={styles.specValues}>
        <Text style={styles.raptorCell}>{rNorm === 'X' ? '✓' : rNorm === 0 ? '✗' : String(rNorm ?? '—')}</Text>
        <Text style={styles.statusIcon}>{icons[status]}</Text>
        <Text style={[styles.rivalCell, { color: textColors[status] }]}>
          {vNorm === 'X' ? '✓' : vNorm === 0 ? '✗' : String(vNorm ?? '—')}
        </Text>
      </View>
    </View>
  );
}

export default function CompararScreen({ route, navigation }) {
  const { vehicle } = route.params ?? {};
  const isRaptorOnly = !vehicle;

  const [activeCategory, setActiveCategory] = useState(CATEGORIAS[0]);
  const [modalVisible, setModalVisible] = useState(false);
  const [newSpecLabel, setNewSpecLabel] = useState('');
  const [newSpecValue, setNewSpecValue] = useState('');
  const [saving, setSaving] = useState(false);
  const [localVehicle, setLocalVehicle] = useState(vehicle);

  const dadosTecnicos = localVehicle?.dadosTecnicos ?? {};

  // All spec keys in current category
  const raptorCategoryKeys = Object.entries(FORD_RAPTOR_SPECS)
    .filter(([, v]) => v.categoria === activeCategory)
    .map(([k]) => k);

  // Extra specs (on rival but not in Raptor)
  const extraKeys = Object.entries(dadosTecnicos)
    .filter(([k, v]) => !FORD_RAPTOR_SPECS[k] && v.categoria === activeCategory)
    .map(([k]) => k);

  async function handleAddExtra() {
    if (!newSpecLabel.trim() || !newSpecValue.trim()) {
      Alert.alert('Atenção', 'Preencha o nome e o valor do item extra.');
      return;
    }
    setSaving(true);
    try {
      await addExtraSpec(
        localVehicle.marcaKey, localVehicle.modeloKey, localVehicle.versaoKey,
        newSpecLabel, newSpecValue
      );
      // Reload vehicle
      const updated = await getVehicle(localVehicle.marcaKey, localVehicle.modeloKey, localVehicle.versaoKey);
      setLocalVehicle(updated);
      setModalVisible(false);
      setNewSpecLabel('');
      setNewSpecValue('');
      Alert.alert('✅ Salvo', 'Item extra cadastrado com sucesso!');
    } catch {
      Alert.alert('Erro', 'Não foi possível salvar o item extra.');
    } finally {
      setSaving(false);
    }
  }

  // Summary stats
  const allRaptorKeys = Object.keys(FORD_RAPTOR_SPECS);
  const matchCount = allRaptorKeys.filter(k => normalize(FORD_RAPTOR_SPECS[k].valor) === 'X' && normalize(dadosTecnicos[k]?.valor) === 'X').length;
  const missingCount = allRaptorKeys.filter(k => normalize(FORD_RAPTOR_SPECS[k].valor) === 'X' && normalize(dadosTecnicos[k]?.valor) !== 'X').length;
  const extraCount = Object.values(dadosTecnicos).filter(v => v.extra).length;

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <Text style={styles.vsLabel}>Ford Ranger Raptor</Text>
          <Text style={styles.vsSymbol}>vs</Text>
          <Text style={styles.rivalName}>
            {isRaptorOnly ? '— (Ficha Técnica)' : `${localVehicle.marca} ${localVehicle.modelo}`}
          </Text>
          {!isRaptorOnly && <Text style={styles.rivalVersion}>{localVehicle.versao}</Text>}
        </View>
      </View>

      {/* Summary */}
      {!isRaptorOnly && (
        <View style={styles.summary}>
          <View style={styles.summaryItem}><Text style={styles.summaryNum}>{matchCount}</Text><Text style={styles.summaryLabel}>Em comum</Text></View>
          <View style={styles.summaryItem}><Text style={[styles.summaryNum, { color: '#DC2626' }]}>{missingCount}</Text><Text style={styles.summaryLabel}>Ausentes</Text></View>
          <View style={styles.summaryItem}><Text style={[styles.summaryNum, { color: '#D97706' }]}>{extraCount}</Text><Text style={styles.summaryLabel}>Extras</Text></View>
        </View>
      )}

      {/* Legend */}
      <View style={styles.legend}>
        <Text style={styles.legendItem}>✅ Em comum</Text>
        <Text style={styles.legendItem}>❌ Ausente no rival</Text>
        <Text style={styles.legendItem}>⭐ Extra do rival</Text>
      </View>

      {/* Column headers */}
      <View style={styles.colHeaders}>
        <Text style={styles.colHeaderLeft}>Raptor</Text>
        <Text style={styles.colHeaderRight}>{isRaptorOnly ? 'Especificação' : 'Rival'}</Text>
      </View>

      {/* Category tabs */}
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.tabs}>
        {CATEGORIAS.map((cat) => (
          <TouchableOpacity
            key={cat}
            style={[styles.tab, activeCategory === cat && styles.tabActive]}
            onPress={() => setActiveCategory(cat)}
          >
            <Text style={[styles.tabText, activeCategory === cat && styles.tabTextActive]}>{cat}</Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {/* Spec list */}
      <ScrollView style={styles.list} showsVerticalScrollIndicator={false}>
        {raptorCategoryKeys.map((key) => {
          const rSpec = FORD_RAPTOR_SPECS[key];
          const rivalSpec = dadosTecnicos[key];
          return (
            <SpecRow
              key={key}
              label={rSpec.label}
              raptorVal={rSpec.valor}
              rivalVal={isRaptorOnly ? rSpec.valor : rivalSpec?.valor}
            />
          );
        })}
        {/* Extra specs from rival in this category */}
        {!isRaptorOnly && extraKeys.map((key) => {
          const spec = dadosTecnicos[key];
          return (
            <SpecRow
              key={key}
              label={spec.label ?? key}
              raptorVal={0}
              rivalVal={spec.valor}
              isExtra
            />
          );
        })}

        {/* Add extra button */}
        {!isRaptorOnly && (
          <AppButton
            title="⭐ Cadastrar item extra do rival"
            variant="secondary"
            onPress={() => setModalVisible(true)}
            style={styles.addExtraBtn}
          />
        )}
        <View style={{ height: 40 }} />
      </ScrollView>

      {/* Modal - add extra spec */}
      <Modal visible={modalVisible} transparent animationType="slide">
        <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={styles.modalOverlay}>
          <View style={styles.modal}>
            <Text style={styles.modalTitle}>⭐ Novo Item Extra</Text>
            <Text style={styles.modalHint}>Cadastre um diferencial que o rival possui e o Raptor não.</Text>
            <TextInput style={styles.modalInput} placeholder="Nome do item (ex: Suspensão FOX)" value={newSpecLabel} onChangeText={setNewSpecLabel} placeholderTextColor="#9CA3AF" />
            <TextInput style={styles.modalInput} placeholder="Valor (ex: X ou 310mm)" value={newSpecValue} onChangeText={setNewSpecValue} placeholderTextColor="#9CA3AF" />
            <View style={styles.modalActions}>
              <AppButton title="Cancelar" variant="secondary" onPress={() => setModalVisible(false)} style={{ flex: 1, marginRight: 8 }} />
              <AppButton title="Salvar" onPress={handleAddExtra} loading={saving} style={{ flex: 1 }} />
            </View>
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F0F4F8' },
  header: { backgroundColor: '#003478', padding: 16, paddingTop: 52 },
  headerLeft: {},
  vsLabel: { fontSize: 13, color: '#93C5FD', fontWeight: '500' },
  vsSymbol: { fontSize: 11, color: '#60A5FA', fontWeight: '700', marginVertical: 2 },
  rivalName: { fontSize: 20, fontWeight: '800', color: '#fff' },
  rivalVersion: { fontSize: 13, color: '#93C5FD', marginTop: 2 },
  summary: { flexDirection: 'row', backgroundColor: '#fff', marginHorizontal: 16, marginTop: 12, borderRadius: 10, padding: 12, justifyContent: 'space-around', shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.06, shadowRadius: 4, elevation: 2 },
  summaryItem: { alignItems: 'center' },
  summaryNum: { fontSize: 24, fontWeight: '800', color: '#059669' },
  summaryLabel: { fontSize: 12, color: '#6B7280', marginTop: 2 },
  legend: { flexDirection: 'row', justifyContent: 'space-around', marginHorizontal: 16, marginTop: 8, marginBottom: 4 },
  legendItem: { fontSize: 11, color: '#6B7280' },
  colHeaders: { flexDirection: 'row', justifyContent: 'space-between', marginHorizontal: 16, marginBottom: 4 },
  colHeaderLeft: { fontSize: 12, fontWeight: '700', color: '#003478' },
  colHeaderRight: { fontSize: 12, fontWeight: '700', color: '#374151' },
  tabs: { marginHorizontal: 16, marginBottom: 8, flexGrow: 0 },
  tab: { paddingHorizontal: 14, paddingVertical: 7, borderRadius: 20, backgroundColor: '#F3F4F6', marginRight: 8, borderWidth: 1, borderColor: '#E5E7EB' },
  tabActive: { backgroundColor: '#003478', borderColor: '#003478' },
  tabText: { fontSize: 12, color: '#374151', fontWeight: '500' },
  tabTextActive: { color: '#fff' },
  list: { flex: 1, marginHorizontal: 16 },
  specRow: { borderRadius: 8, padding: 10, marginBottom: 6 },
  extraRow: { borderWidth: 1, borderColor: '#FCD34D' },
  specLabelWrap: { flexDirection: 'row', alignItems: 'center', marginBottom: 6 },
  specLabel: { fontSize: 13, fontWeight: '500', flex: 1 },
  extraBadge: { fontSize: 10, fontWeight: '700', color: '#D97706', backgroundColor: '#FEF3C7', paddingHorizontal: 6, paddingVertical: 2, borderRadius: 4, marginLeft: 6 },
  specValues: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  raptorCell: { fontSize: 14, fontWeight: '700', color: '#003478', width: 40, textAlign: 'left' },
  statusIcon: { fontSize: 16, textAlign: 'center', flex: 1 },
  rivalCell: { fontSize: 14, fontWeight: '700', width: 40, textAlign: 'right' },
  addExtraBtn: { marginTop: 12, marginBottom: 8 },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' },
  modal: { backgroundColor: '#fff', borderTopLeftRadius: 20, borderTopRightRadius: 20, padding: 24 },
  modalTitle: { fontSize: 18, fontWeight: '700', color: '#003478', marginBottom: 6 },
  modalHint: { fontSize: 13, color: '#6B7280', marginBottom: 16, lineHeight: 18 },
  modalInput: { borderWidth: 1.5, borderColor: '#D1D5DB', borderRadius: 8, paddingHorizontal: 12, paddingVertical: 10, fontSize: 15, color: '#111827', marginBottom: 12, backgroundColor: '#F9FAFB' },
  modalActions: { flexDirection: 'row', marginTop: 8 },
});
