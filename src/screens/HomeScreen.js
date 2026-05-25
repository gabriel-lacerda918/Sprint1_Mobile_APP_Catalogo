import { useEffect, useState, useCallback } from 'react';
import { View, Text, FlatList, StyleSheet, TextInput, Alert, TouchableOpacity, ActivityIndicator } from 'react-native';
import { getAllVehicles, deleteVehicle } from '../firebase/vehicleService';
import VehicleCard from '../components/VehicleCard';
import AppButton from '../components/AppButton';

export default function HomeScreen({ navigation }) {
  const [vehicles, setVehicles] = useState([]);
  const [filtered, setFiltered] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  const loadVehicles = useCallback(async () => {
    try {
      setLoading(true);
      const list = await getAllVehicles();
      setVehicles(list);
      setFiltered(list);
    } catch (e) {
      Alert.alert('Erro', 'Não foi possível carregar os veículos.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const unsubscribe = navigation.addListener('focus', loadVehicles);
    return unsubscribe;
  }, [navigation, loadVehicles]);

  useEffect(() => {
    if (!search.trim()) { setFiltered(vehicles); return; }
    const q = search.toLowerCase();
    setFiltered(vehicles.filter(v => v.marca?.toLowerCase().includes(q) || v.modelo?.toLowerCase().includes(q) || v.versao?.toLowerCase().includes(q)));
  }, [search, vehicles]);

  function handleDelete(vehicle) {
    Alert.alert('Excluir veículo', `Deseja excluir ${vehicle.marca} ${vehicle.modelo}?`, [
      { text: 'Cancelar', style: 'cancel' },
      { text: 'Excluir', style: 'destructive', onPress: async () => { await deleteVehicle(vehicle.marcaKey, vehicle.modeloKey, vehicle.versaoKey); loadVehicles(); } },
    ]);
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View>
          <Text style={styles.title}>🏁 Ford Raptor</Text>
          <Text style={styles.subtitle}>Comparador de Concorrentes</Text>
        </View>
        <AppButton title="+ Novo" onPress={() => navigation.navigate('CadastrarVeiculo')} style={styles.addBtn} />
      </View>
      <View style={styles.searchBox}>
        <Text style={styles.searchIcon}>🔍</Text>
        <TextInput style={styles.searchInput} placeholder="Buscar marca, modelo ou versão..." placeholderTextColor="#9CA3AF" value={search} onChangeText={setSearch} />
      </View>
      <TouchableOpacity style={styles.raptorBanner} onPress={() => navigation.navigate('Comparar', { vehicle: null })} activeOpacity={0.85}>
        <Text style={styles.raptorLabel}>📋 Ver ficha do Ford Ranger Raptor</Text>
        <Text style={styles.raptorArrow}>›</Text>
      </TouchableOpacity>
      {loading ? (
        <View style={styles.center}><ActivityIndicator size="large" color="#003478" /><Text style={styles.loadingText}>Carregando veículos...</Text></View>
      ) : (
        <FlatList
          data={filtered}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => <VehicleCard vehicle={item} onPress={() => navigation.navigate('Comparar', { vehicle: item })} onDelete={() => handleDelete(item)} />}
          contentContainerStyle={styles.list}
          ListEmptyComponent={
            <View style={styles.empty}>
              <Text style={styles.emptyIcon}>🚗</Text>
              <Text style={styles.emptyText}>{search ? 'Nenhum veículo encontrado.' : 'Nenhum concorrente cadastrado ainda.'}</Text>
              <Text style={styles.emptyHint}>Toque em "+ Novo" para cadastrar um veículo concorrente.</Text>
            </View>
          }
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F0F4F8' },
  header: { backgroundColor: '#003478', padding: 20, paddingTop: 52, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end' },
  title: { fontSize: 24, fontWeight: '800', color: '#fff' },
  subtitle: { fontSize: 13, color: '#93C5FD', marginTop: 2 },
  addBtn: { paddingHorizontal: 16, minHeight: 38, paddingVertical: 8 },
  searchBox: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#fff', margin: 16, marginBottom: 8, borderRadius: 10, paddingHorizontal: 12, borderWidth: 1, borderColor: '#E5E7EB' },
  searchIcon: { fontSize: 16, marginRight: 8 },
  searchInput: { flex: 1, height: 44, fontSize: 15, color: '#111827' },
  raptorBanner: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', backgroundColor: '#EFF6FF', marginHorizontal: 16, marginBottom: 12, borderRadius: 10, padding: 12, borderWidth: 1, borderColor: '#BFDBFE' },
  raptorLabel: { fontSize: 14, color: '#1D4ED8', fontWeight: '600' },
  raptorArrow: { fontSize: 20, color: '#1D4ED8' },
  list: { padding: 16, paddingTop: 4 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  loadingText: { marginTop: 12, color: '#6B7280', fontSize: 15 },
  empty: { alignItems: 'center', paddingTop: 60 },
  emptyIcon: { fontSize: 48, marginBottom: 12 },
  emptyText: { fontSize: 17, fontWeight: '600', color: '#374151', marginBottom: 6 },
  emptyHint: { fontSize: 14, color: '#9CA3AF', textAlign: 'center' },
});
