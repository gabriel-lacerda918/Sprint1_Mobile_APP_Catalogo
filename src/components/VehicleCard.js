import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';

export default function VehicleCard({ vehicle, onPress, onDelete }) {
  return (
    <TouchableOpacity style={styles.card} onPress={onPress} activeOpacity={0.85}>
      <View style={styles.brandBadge}>
        <Text style={styles.brandText}>{vehicle.marca?.toUpperCase()}</Text>
      </View>
      <View style={styles.info}>
        <Text style={styles.model}>{vehicle.modelo}</Text>
        <Text style={styles.version}>{vehicle.versao}</Text>
      </View>
      <View style={styles.actions}>
        <TouchableOpacity style={styles.compareBtn} onPress={onPress}>
          <Text style={styles.compareBtnText}>Comparar</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.deleteBtn} onPress={onDelete}>
          <Text style={styles.deleteBtnText}>✕</Text>
        </TouchableOpacity>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: { backgroundColor: '#fff', borderRadius: 12, padding: 14, marginBottom: 12, flexDirection: 'row', alignItems: 'center', shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.08, shadowRadius: 6, elevation: 3, borderLeftWidth: 4, borderLeftColor: '#003478' },
  brandBadge: { backgroundColor: '#003478', borderRadius: 8, paddingHorizontal: 8, paddingVertical: 4, marginRight: 12, minWidth: 60, alignItems: 'center' },
  brandText: { color: '#fff', fontWeight: '700', fontSize: 11 },
  info: { flex: 1 },
  model: { fontSize: 16, fontWeight: '700', color: '#111827' },
  version: { fontSize: 13, color: '#6B7280', marginTop: 2 },
  actions: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  compareBtn: { backgroundColor: '#003478', borderRadius: 6, paddingHorizontal: 10, paddingVertical: 6 },
  compareBtnText: { color: '#fff', fontSize: 12, fontWeight: '600' },
  deleteBtn: { backgroundColor: '#FEE2E2', borderRadius: 6, paddingHorizontal: 8, paddingVertical: 6 },
  deleteBtnText: { color: '#DC2626', fontSize: 12, fontWeight: '700' },
});
