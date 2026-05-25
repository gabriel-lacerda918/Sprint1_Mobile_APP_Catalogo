import { useState, useEffect } from 'react';
import {
  View, Text, StyleSheet, ScrollView, Alert,
  ActivityIndicator, TouchableOpacity,
} from 'react-native';
import { saveVehicle } from '../firebase/vehicleService';
import { FORD_RAPTOR_SPECS, CATEGORIAS } from '../data/raptorSpecs';
import { buscarVeiculo, mapApiDataToSpecs } from '../data/carAPI';
import AppInput from '../components/AppInput';
import AppButton from '../components/AppButton';

export default function CadastrarVeiculoScreen({ navigation }) {
  const [marca, setMarca] = useState('');
  const [modelo, setModelo] = useState('');
  const [versao, setVersao] = useState('');
  const [specs, setSpecs] = useState({});
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [searching, setSearching] = useState(false);
  const [activeCategory, setActiveCategory] = useState(CATEGORIAS[0]);

  // Inicializa specs com todos os campos do Raptor zerados
  useEffect(() => {
    const initial = {};
    Object.entries(FORD_RAPTOR_SPECS).forEach(([key, spec]) => {
      initial[key] = { ...spec, valor: '' };
    });
    setSpecs(initial);
  }, []);

  async function handleSearchAPI() {
    if (!modelo.trim()) { Alert.alert('Atenção', 'Digite o modelo para buscar na API.'); return; }
    setSearching(true);
    try {
      const results = await buscarVeiculo(`${marca} ${modelo}`.trim());
      if (results.length > 0) {
        const apiSpecs = mapApiDataToSpecs(results[0]);
        setSpecs((prev) => {
          const updated = { ...prev };
          Object.entries(apiSpecs).forEach(([k, v]) => {
            if (updated[k]) updated[k] = { ...updated[k], valor: v.valor };
            else updated[k] = v;
          });
          return updated;
        });
        Alert.alert('✅ Sucesso', `Dados importados da API para ${results[0].modelo || modelo}.\nPreencha os campos restantes manualmente.`);
      } else {
        Alert.alert('API', 'Nenhum dado encontrado na API para este modelo.\nPreencha manualmente os campos abaixo.');
      }
    } catch {
      Alert.alert('Erro', 'Falha ao consultar a API. Preencha manualmente.');
    } finally {
      setSearching(false);
    }
  }

  function updateSpec(key, value) {
    setSpecs((prev) => ({ ...prev, [key]: { ...prev[key], valor: value } }));
  }

  function validate() {
    const e = {};
    if (!marca.trim()) e.marca = 'Informe a marca.';
    if (!modelo.trim()) e.modelo = 'Informe o modelo.';
    if (!versao.trim()) e.versao = 'Informe a versão.';
    setErrors(e);
    return Object.keys(e).length === 0;
  }

  async function handleSave() {
    if (!validate()) return;
    setLoading(true);
    try {
      // Limpa specs: remove entradas com valor vazio
      const cleanSpecs = {};
      Object.entries(specs).forEach(([k, v]) => {
        if (v.valor !== '' && v.valor !== null && v.valor !== undefined) {
          cleanSpecs[k] = v;
        }
      });
      await saveVehicle({ marca, modelo, versao, dadosTecnicos: cleanSpecs });
      Alert.alert('✅ Cadastrado!', `${marca} ${modelo} ${versao} salvo com sucesso.`, [
        { text: 'OK', onPress: () => navigation.goBack() },
      ]);
    } catch (e) {
      Alert.alert('Erro', 'Não foi possível salvar o veículo.');
    } finally {
      setLoading(false);
    }
  }

  const categorySpecs = Object.entries(specs).filter(
    ([, v]) => v.categoria === activeCategory
  );

  return (
    <ScrollView style={styles.container} keyboardShouldPersistTaps="handled">
      {/* Identificação */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>📝 Identificação do Veículo</Text>
        <AppInput label="Marca *" placeholder="Ex: Mitsubishi" value={marca} onChangeText={setMarca} error={errors.marca} autoCapitalize="words" />
        <AppInput label="Modelo *" placeholder="Ex: L200 Triton" value={modelo} onChangeText={setModelo} error={errors.modelo} autoCapitalize="words" />
        <AppInput label="Versão *" placeholder="Ex: Sport 2.4 AT 4x4 2025" value={versao} onChangeText={setVersao} error={errors.versao} autoCapitalize="words" />
        <AppButton
          title={searching ? 'Buscando na API...' : '🔎 Buscar dados na API'}
          onPress={handleSearchAPI}
          variant="secondary"
          loading={searching}
          disabled={!modelo.trim()}
        />
      </View>

      {/* Dados Técnicos */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>⚙️ Dados Técnicos</Text>
        <Text style={styles.hint}>Preencha os dados comparativos com o Ford Ranger Raptor. Deixe em branco campos não aplicáveis.</Text>

        {/* Category tabs */}
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.tabs}>
          {CATEGORIAS.map((cat) => (
            <TouchableOpacity
              key={cat}
              style={[styles.tab, activeCategory === cat && styles.tabActive]}
              onPress={() => setActiveCategory(cat)}
            >
              <Text style={[styles.tabText, activeCategory === cat && styles.tabTextActive]}>
                {cat}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        {categorySpecs.map(([key, spec]) => (
          <View key={key} style={styles.specRow}>
            <Text style={styles.specLabel}>{spec.label}</Text>
            <Text style={styles.raptorRef}>
              Raptor: <Text style={styles.raptorVal}>{spec.valor === 'X' ? '✓' : spec.valor === 0 ? '✗' : FORD_RAPTOR_SPECS[key]?.valor ?? '—'}</Text>
            </Text>
            <AppInput
              placeholder={FORD_RAPTOR_SPECS[key]?.valor === 'X' ? 'X ou 0' : String(FORD_RAPTOR_SPECS[key]?.valor ?? '')}
              value={String(spec.valor)}
              onChangeText={(v) => updateSpec(key, v)}
              style={styles.specInput}
            />
          </View>
        ))}
      </View>

      <AppButton title={loading ? 'Salvando...' : '💾 Salvar Veículo'} onPress={handleSave} loading={loading} style={styles.saveBtn} />
      <View style={{ height: 40 }} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F0F4F8' },
  section: { backgroundColor: '#fff', margin: 16, marginBottom: 8, borderRadius: 12, padding: 16, shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.06, shadowRadius: 4, elevation: 2 },
  sectionTitle: { fontSize: 17, fontWeight: '700', color: '#003478', marginBottom: 14 },
  hint: { fontSize: 13, color: '#6B7280', marginBottom: 12, lineHeight: 18 },
  tabs: { marginBottom: 12 },
  tab: { paddingHorizontal: 14, paddingVertical: 7, borderRadius: 20, backgroundColor: '#F3F4F6', marginRight: 8, borderWidth: 1, borderColor: '#E5E7EB' },
  tabActive: { backgroundColor: '#003478', borderColor: '#003478' },
  tabText: { fontSize: 13, color: '#374151', fontWeight: '500' },
  tabTextActive: { color: '#fff' },
  specRow: { marginBottom: 12, borderBottomWidth: 1, borderBottomColor: '#F3F4F6', paddingBottom: 12 },
  specLabel: { fontSize: 13, fontWeight: '600', color: '#374151', marginBottom: 4 },
  raptorRef: { fontSize: 12, color: '#9CA3AF', marginBottom: 6 },
  raptorVal: { color: '#003478', fontWeight: '700' },
  specInput: { marginBottom: 0 },
  saveBtn: { marginHorizontal: 16, marginTop: 8 },
});
