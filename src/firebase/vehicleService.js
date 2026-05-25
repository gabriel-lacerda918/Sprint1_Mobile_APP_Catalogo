import { push, ref, set, get, remove, update } from 'firebase/database';
import { db } from './config';

// ─── Helpers ─────────────────────────────────────────────────────────────────

function sanitizeKey(str) {
  return str
    .trim()
    .toLowerCase()
    .replace(/\s+/g, '_')
    .replace(/[.#$[\]/]/g, '_');
}

// ─── Veículos ─────────────────────────────────────────────────────────────────
// Estrutura: veiculos/{marca}/{modelo}/{versao}/dadosTecnicos

export async function saveVehicle(vehicle) {
  const { marca, modelo, versao, dadosTecnicos } = vehicle;
  const marcaKey = sanitizeKey(marca);
  const modeloKey = sanitizeKey(modelo);
  const versaoKey = sanitizeKey(versao);

  const vehicleRef = ref(
    db,
    `veiculos/${marcaKey}/${modeloKey}/${versaoKey}`
  );

  await set(vehicleRef, {
    marca: marca.trim(),
    modelo: modelo.trim(),
    versao: versao.trim(),
    dadosTecnicos: dadosTecnicos || {},
    updatedAt: Date.now(),
  });

  return `${marcaKey}/${modeloKey}/${versaoKey}`;
}

export async function getAllVehicles() {
  const vehiclesRef = ref(db, 'veiculos');
  const snapshot = await get(vehiclesRef);

  if (!snapshot.exists()) return [];

  const result = [];
  const data = snapshot.val();

  Object.entries(data).forEach(([marcaKey, modelos]) => {
    Object.entries(modelos).forEach(([modeloKey, versoes]) => {
      Object.entries(versoes).forEach(([versaoKey, vData]) => {
        result.push({
          id: `${marcaKey}/${modeloKey}/${versaoKey}`,
          marcaKey,
          modeloKey,
          versaoKey,
          ...vData,
        });
      });
    });
  });

  return result;
}

export async function getVehicle(marcaKey, modeloKey, versaoKey) {
  const vehicleRef = ref(db, `veiculos/${marcaKey}/${modeloKey}/${versaoKey}`);
  const snapshot = await get(vehicleRef);
  if (!snapshot.exists()) return null;
  return {
    id: `${marcaKey}/${modeloKey}/${versaoKey}`,
    marcaKey,
    modeloKey,
    versaoKey,
    ...snapshot.val(),
  };
}

export async function deleteVehicle(marcaKey, modeloKey, versaoKey) {
  const vehicleRef = ref(db, `veiculos/${marcaKey}/${modeloKey}/${versaoKey}`);
  await remove(vehicleRef);
}

export async function updateVehicleTechnical(marcaKey, modeloKey, versaoKey, dadosTecnicos) {
  const vehicleRef = ref(
    db,
    `veiculos/${marcaKey}/${modeloKey}/${versaoKey}/dadosTecnicos`
  );
  await set(vehicleRef, dadosTecnicos);
}

export async function addExtraSpec(marcaKey, modeloKey, versaoKey, specKey, specValue) {
  const specRef = ref(
    db,
    `veiculos/${marcaKey}/${modeloKey}/${versaoKey}/dadosTecnicos/${sanitizeKey(specKey)}`
  );
  await set(specRef, { label: specKey, valor: specValue, extra: true });
}
