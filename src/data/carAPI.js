// Integração com a API: https://github.com/GustavoSachetto/Api-carros
// Base URL pública usada como referência no repositório

const API_BASE = 'https://api-carros-seven.vercel.app';

async function fetchAPI(endpoint) {
  try {
    const response = await fetch(`${API_BASE}${endpoint}`, {
      headers: { 'Content-Type': 'application/json' },
      timeout: 8000,
    });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    return await response.json();
  } catch (err) {
    console.warn('[CarAPI] Falha na requisição:', err.message);
    return null;
  }
}

// Retorna lista de marcas disponíveis na API
export async function getMarcas() {
  const data = await fetchAPI('/marcas');
  if (!data) return [];
  // Normaliza para array de strings
  if (Array.isArray(data)) return data;
  if (data.data && Array.isArray(data.data)) return data.data;
  return [];
}

// Retorna veículos de uma marca
export async function getVeiculosPorMarca(marcaId) {
  const data = await fetchAPI(`/veiculos?marca=${marcaId}`);
  if (!data) return [];
  if (Array.isArray(data)) return data;
  if (data.data && Array.isArray(data.data)) return data.data;
  return [];
}

// Retorna detalhes de um veículo específico
export async function getDetalheVeiculo(veiculoId) {
  const data = await fetchAPI(`/veiculos/${veiculoId}`);
  if (!data) return null;
  if (data.data) return data.data;
  return data;
}

// Busca por nome/modelo
export async function buscarVeiculo(query) {
  const data = await fetchAPI(`/veiculos?search=${encodeURIComponent(query)}`);
  if (!data) return [];
  if (Array.isArray(data)) return data;
  if (data.data && Array.isArray(data.data)) return data.data;
  return [];
}

// Mapeia dados retornados pela API para o formato de dadosTecnicos do app
export function mapApiDataToSpecs(apiVehicle) {
  if (!apiVehicle) return {};
  const specs = {};

  if (apiVehicle.motor || apiVehicle.engine) {
    specs.motor_api = {
      label: 'Motor (API)',
      valor: apiVehicle.motor || apiVehicle.engine,
      categoria: 'Motor & Transmissão',
    };
  }
  if (apiVehicle.potencia || apiVehicle.power) {
    const raw = apiVehicle.potencia || apiVehicle.power;
    const num = parseInt(String(raw).replace(/\D/g, ''), 10);
    if (!isNaN(num)) {
      specs.potencia = { label: 'Potência (cv)', valor: num, categoria: 'Motor & Transmissão' };
    }
  }
  if (apiVehicle.torque) {
    const num = parseInt(String(apiVehicle.torque).replace(/\D/g, ''), 10);
    if (!isNaN(num)) {
      specs.torque = { label: 'Torque (Nm)', valor: num, categoria: 'Motor & Transmissão' };
    }
  }
  if (apiVehicle.cambio || apiVehicle.transmissao) {
    const val = apiVehicle.cambio || apiVehicle.transmissao;
    specs.transmissao_automatica = {
      label: 'Transmissão Automática',
      valor: /autom/i.test(val) ? 'X' : 0,
      categoria: 'Motor & Transmissão',
    };
  }
  if (apiVehicle.tracao) {
    specs.tracao_integral_awd = {
      label: 'Tração Integral (AWD)',
      valor: /4x4|awd|4wd/i.test(apiVehicle.tracao) ? 'X' : 0,
      categoria: '4x4 & Off Road',
    };
  }

  return specs;
}
