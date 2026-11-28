const DATASET_EJEMPLO = [
  { sku: "REP-4501", descripcion: "Rodamiento esférico SKF 22320 para chancadora", stockActual: 4, demandaDiaria: 1.5, desviacionDemanda: 0.6, leadTimeDias: 12, costoUnitario: 480.00, nivelServicio: 99 },
  { sku: "REP-4502", descripcion: "Filtro hidráulico de alta presión Caterpillar", stockActual: 28, demandaDiaria: 3.2, desviacionDemanda: 1.1, leadTimeDias: 7, costoUnitario: 95.50, nivelServicio: 95 },
  { sku: "REP-4503", descripcion: "Faja transportadora reforzada EP-500 (metro)", stockActual: 190, demandaDiaria: 6.0, desviacionDemanda: 1.8, leadTimeDias: 15, costoUnitario: 140.00, nivelServicio: 95 },
  { sku: "REP-4504", descripcion: "Bomba sumergible de lodos 15 HP", stockActual: 1, demandaDiaria: 0.4, desviacionDemanda: 0.25, leadTimeDias: 20, costoUnitario: 3250.00, nivelServicio: 99 },
  { sku: "SUM-1102", descripcion: "Aceite sintético ISO VG 220 (cilindro 55 gal)", stockActual: 14, demandaDiaria: 1.2, desviacionDemanda: 0.4, leadTimeDias: 5, costoUnitario: 620.00, nivelServicio: 95 },
  { sku: "SUM-1108", descripcion: "Reactivo floculante aniónico bolsa 25 kg", stockActual: 95, demandaDiaria: 8.5, desviacionDemanda: 2.4, leadTimeDias: 10, costoUnitario: 112.00, nivelServicio: 99 },
  { sku: "EPP-8010", descripcion: "Respirador media cara silicona + filtros P100", stockActual: 110, demandaDiaria: 4.0, desviacionDemanda: 1.0, leadTimeDias: 6, costoUnitario: 42.00, nivelServicio: 90 },
  { sku: "EPP-8025", descripcion: "Botín de seguridad dieléctrico puntera composite", stockActual: 22, demandaDiaria: 2.5, desviacionDemanda: 0.9, leadTimeDias: 9, costoUnitario: 78.00, nivelServicio: 95 },
  { sku: "REP-4519", descripcion: "Sensor inductivo de proximidad IP68 Siemens", stockActual: 3, demandaDiaria: 0.8, desviacionDemanda: 0.35, leadTimeDias: 14, costoUnitario: 210.00, nivelServicio: 99 },
  { sku: "SUM-1140", descripcion: "Electrodo revestido E7018 1/8 caja 20 kg", stockActual: 64, demandaDiaria: 3.0, desviacionDemanda: 0.7, leadTimeDias: 5, costoUnitario: 68.00, nivelServicio: 90 }
];

let inventario = [];

const Z_SCORES = { 90: 1.28, 95: 1.65, 99: 2.33 };

function mostrarAlerta(mensaje, tipo = 'success') {
  const box = document.getElementById('alerta');
  box.textContent = mensaje;
  box.className = 'alert ' + tipo;
}

function ocultarAlerta() {
  document.getElementById('alerta').className = 'alert';
}

function validarItem(item) {
  if (!item.sku || !String(item.sku).trim()) {
    return 'Error de validación: El código SKU es obligatorio y no puede estar vacío.';
  }
  if (!item.descripcion || !String(item.descripcion).trim()) {
    return 'Error de validación: La descripción del ítem es obligatoria.';
  }
  if (isNaN(item.stockActual) || item.stockActual < 0) {
    return `Error en ${item.sku}: El stock actual debe ser un número mayor o igual a 0.`;
  }
  if (isNaN(item.demandaDiaria) || item.demandaDiaria <= 0) {
    return `Error en ${item.sku}: La demanda diaria debe ser mayor a 0.`;
  }
  if (isNaN(item.desviacionDemanda) || item.desviacionDemanda < 0) {
    return `Error en ${item.sku}: La desviación estándar de la demanda no puede ser negativa.`;
  }
  if (isNaN(item.leadTimeDias) || item.leadTimeDias <= 0) {
    return `Error en ${item.sku}: El Lead Time (días) debe ser mayor a 0.`;
  }
  if (isNaN(item.costoUnitario) || item.costoUnitario <= 0) {
    return `Error en ${item.sku}: El costo unitario debe ser mayor a 0.`;
  }
  return null;
}

function calcularMetricas(items) {
  // 1. Cálculo individual de SS, ROP, Cobertura y Orden Sugerida
  const calculados = items.map(it => {
    const z = Z_SCORES[Number(it.nivelServicio)] || 1.65;
    const ss = z * it.desviacionDemanda * Math.sqrt(it.leadTimeDias);
    const rop = (it.demandaDiaria * it.leadTimeDias) + ss;
    const coberturaDias = it.stockActual / it.demandaDiaria;
    const pedirUnidades = it.stockActual <= rop
      ? Math.max(0, Math.ceil((rop + it.demandaDiaria * 15) - it.stockActual))
      : 0;
    const inversion = pedirUnidades * it.costoUnitario;
    const consumoAnualValor = it.demandaDiaria * 365 * it.costoUnitario;

    let estado = 'OPTIMO';
    let estadoTexto = 'ÓPTIMO';
    let prioridad = 3;
    if (it.stockActual <= ss) {
      estado = 'CRITICO';
      estadoTexto = 'CRÍTICO (Quiebre)';
      prioridad = 1;
    } else if (it.stockActual <= rop) {
      estado = 'REORDEN';
      estadoTexto = 'REORDENAR';
      prioridad = 2;
    }

    return {
      ...it,
      ss: Number(ss.toFixed(1)),
      rop: Number(rop.toFixed(1)),
      coberturaDias: Number(coberturaDias.toFixed(1)),
      pedirUnidades,
      inversion,
      consumoAnualValor,
      estado,
      estadoTexto,
      prioridad
    };
  });

  // 2. Clasificación ABC por valor de consumo anualizado (Mejora v2)
  const totalValorAnual = calculados.reduce((acc, x) => acc + x.consumoAnualValor, 0) || 1;
  const ordenadosValor = [...calculados].sort((a, b) => b.consumoAnualValor - a.consumoAnualValor);
  let acumulado = 0;
  const mapaABC = {};
  ordenadosValor.forEach(item => {
    acumulado += item.consumoAnualValor;
    const pct = (acumulado / totalValorAnual) * 100;
    mapaABC[item.sku] = pct <= 80 ? 'A' : (pct <= 95 ? 'B' : 'C');
  });

  return calculados
    .map(x => ({ ...x, claseABC: mapaABC[x.sku] || 'C' }))
    .sort((a, b) => a.prioridad - b.prioridad || a.coberturaDias - b.coberturaDias);
}

function renderizar() {
  const evaluados = calcularMetricas(inventario);
  const fEstado = document.getElementById('filtroEstado').value;
  const fABC = document.getElementById('filtroABC').value;

  const filtrados = evaluados.filter(x => {
    const okEstado = fEstado === 'TODOS' ||
      (fEstado === 'URGENTES' && (x.estado === 'CRITICO' || x.estado === 'REORDEN')) ||
      x.estado === fEstado;
    const okABC = fABC === 'TODOS' || x.claseABC === fABC;
    return okEstado && okABC;
  });

  // KPIs
  const criticos = evaluados.filter(x => x.estado === 'CRITICO').length;
  const reorden = evaluados.filter(x => x.estado === 'REORDEN').length;
  const claseA = evaluados.filter(x => x.claseABC === 'A').length;
  const inversionTotal = evaluados.reduce((acc, x) => acc + x.inversion, 0);
  const cobProm = evaluados.length
    ? (evaluados.reduce((acc, x) => acc + x.coberturaDias, 0) / evaluados.length)
    : 0;

  document.getElementById('kpiTotal').textContent = evaluados.length;
  document.getElementById('kpiClaseA').textContent = `${claseA} ítems Clase A (80% impacto)`;
  document.getElementById('kpiCriticos').textContent = criticos;
  document.getElementById('kpiReorden').textContent = reorden;
  document.getElementById('kpiInversion').textContent = '$' + inversionTotal.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  document.getElementById('kpiCobertura').textContent = `Cobertura prom.: ${cobProm.toFixed(1)} días`;

  // Tabla
  const tbody = document.getElementById('tablaBody');
  if (filtrados.length === 0) {
    tbody.innerHTML = '<tr><td colspan="12" style="text-align:center;color:#64748b;padding:20px;">No hay SKUs que coincidan con el filtro seleccionado.</td></tr>';
  } else {
    tbody.innerHTML = filtrados.map(x => `
      <tr>
        <td><strong>${x.sku}</strong></td>
        <td>${x.descripcion}</td>
        <td><span class="abc-tag abc-${x.claseABC}">Clase ${x.claseABC}</span></td>
        <td class="num">${x.stockActual}</td>
        <td class="num">${x.demandaDiaria}</td>
        <td class="num">${x.leadTimeDias}</td>
        <td class="num">${x.ss}</td>
        <td class="num"><strong>${x.rop}</strong></td>
        <td class="num">${x.coberturaDias} d</td>
        <td><span class="badge ${x.estado}">${x.estadoTexto}</span></td>
        <td class="num"><strong>${x.pedirUnidades > 0 ? x.pedirUnidades : '-'}</strong></td>
        <td class="num">${x.inversion > 0 ? '$' + x.inversion.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) : '-'}</td>
      </tr>
    `).join('');
  }

  actualizarDiagnosticoEjecutivo(evaluados, criticos, reorden, inversionTotal);
}

function actualizarDiagnosticoEjecutivo(evaluados, criticos, reorden, inversionTotal) {
  const box = document.getElementById('diagnosticoIA');
  if (evaluados.length === 0) {
    box.innerHTML = 'Carga el dataset de ejemplo o agrega ítems para generar el análisis de criticidad ABC y prioridades de compra.';
    return;
  }
  const urgentesA = evaluados.filter(x => x.claseABC === 'A' && x.estado !== 'OPTIMO');
  const topUrgente = evaluados.find(x => x.estado === 'CRITICO') || evaluados[0];

  box.innerHTML = `
    <strong>Resumen Ejecutivo del Agente Planificador:</strong>
    <ul>
      <li><strong>Riesgo Operativo:</strong> Se detectan <strong>${criticos} SKU(s) en quiebre inminente</strong> y <strong>${reorden} en punto de reorden</strong> de un total de ${evaluados.length} ítems analizados.</li>
      <li><strong>Prioridad Parettiana (Clase A):</strong> ${urgentesA.length > 0
        ? `Atender de inmediato <strong>${urgentesA.map(u => u.sku).join(', ')}</strong> por concentrar alto valor de consumo y stock bajo ROP.`
        : 'Todos los ítems Clase A cuentan con cobertura saludable sobre su Punto de Reorden.'}</li>
      <li><strong>Acción Recomendada:</strong> Emitir orden de reposición urgente iniciando por <strong>${topUrgente.sku}</strong> (${topUrgente.descripcion}, cobertura ${topUrgente.coberturaDias} días). Inversión total requerida: <strong>$${inversionTotal.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} USD</strong>.</li>
    </ul>
  `;
}

function agregarSKUManual(event) {
  event.preventDefault();
  ocultarAlerta();

  const nuevo = {
    sku: document.getElementById('sku').value.trim().toUpperCase(),
    descripcion: document.getElementById('descripcion').value.trim(),
    stockActual: parseFloat(document.getElementById('stockActual').value),
    demandaDiaria: parseFloat(document.getElementById('demandaDiaria').value),
    desviacionDemanda: parseFloat(document.getElementById('desviacionDemanda').value),
    leadTimeDias: parseInt(document.getElementById('leadTimeDias').value, 10),
    costoUnitario: parseFloat(document.getElementById('costoUnitario').value),
    nivelServicio: parseInt(document.getElementById('nivelServicio').value, 10)
  };

  const error = validarItem(nuevo);
  if (error) {
    mostrarAlerta(error, 'error');
    return;
  }

  const idx = inventario.findIndex(x => x.sku === nuevo.sku);
  if (idx >= 0) {
    inventario[idx] = nuevo;
    mostrarAlerta(`SKU ${nuevo.sku} actualizado y recalculado correctamente.`, 'success');
  } else {
    inventario.push(nuevo);
    mostrarAlerta(`SKU ${nuevo.sku} simulado y agregado al tablero.`, 'success');
  }

  document.getElementById('skuForm').reset();
  document.getElementById('nivelServicio').value = '95';
  renderizar();
}

function cargarDatosEjemplo() {
  inventario = DATASET_EJEMPLO.map(x => ({ ...x }));
  renderizar();
  mostrarAlerta('Dataset industrial/minero cargado (10 SKUs). Análisis ABC y Punto de Reorden actualizados.', 'success');
}

function limpiarTodo() {
  inventario = [];
  renderizar();
  mostrarAlerta('Tablero limpiado. Ingresa un SKU manual o carga un archivo.', 'success');
}

function importarArchivo(event) {
  const file = event.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = function(e) {
    try {
      const contenido = e.target.result.trim();
      let registros = [];
      if (file.name.toLowerCase().endsWith('.json')) {
        registros = JSON.parse(contenido);
        if (!Array.isArray(registros)) throw new Error('El JSON debe contener un arreglo de objetos SKU.');
      } else {
        const lineas = contenido.split(/\r?\n/).filter(l => l.trim());
        if (lineas.length < 2) throw new Error('El archivo CSV está vacío o no tiene filas de datos.');
        for (let i = 1; i < lineas.length; i++) {
          const cols = lineas[i].split(',');
          registros.push({
            sku: cols[0]?.trim(),
            descripcion: cols[1]?.trim(),
            stockActual: parseFloat(cols[2]),
            demandaDiaria: parseFloat(cols[3]),
            desviacionDemanda: parseFloat(cols[4]),
            leadTimeDias: parseInt(cols[5], 10),
            costoUnitario: parseFloat(cols[6]),
            nivelServicio: parseInt(cols[7] || '95', 10)
          });
        }
      }

      if (registros.length === 0) throw new Error('No se encontraron registros válidos en el archivo.');
      for (const r of registros) {
        const err = validarItem(r);
        if (err) throw new Error(err);
      }

      inventario = registros;
      renderizar();
      mostrarAlerta(`Archivo "${file.name}" importado con éxito (${registros.length} SKUs procesados).`, 'success');
    } catch (err) {
      mostrarAlerta('Error al importar archivo: ' + err.message, 'error');
    } finally {
      event.target.value = '';
    }
  };
  reader.readAsText(file);
}

function exportarOrdenCSV() {
  const evaluados = calcularMetricas(inventario).filter(x => x.pedirUnidades > 0);
  if (evaluados.length === 0) {
    mostrarAlerta('No hay ítems pendientes de reposición para exportar.', 'error');
    return;
  }
  const encabezados = ['SKU', 'Descripcion', 'Clase_ABC', 'Stock_Actual', 'Stock_Seguridad', 'ROP', 'Estado', 'Cantidad_Pedir', 'Costo_Unitario_USD', 'Inversion_Total_USD'];
  const filas = evaluados.map(x => [
    x.sku,
    `"${x.descripcion.replace(/"/g, '""')}"`,
    x.claseABC,
    x.stockActual,
    x.ss,
    x.rop,
    x.estado,
    x.pedirUnidades,
    x.costoUnitario.toFixed(2),
    x.inversion.toFixed(2)
  ].join(','));

  const csv = [encabezados.join(','), ...filas].join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `Orden_Reposicion_StockGuard_${new Date().toISOString().slice(0, 10)}.csv`;
  a.click();
  URL.revokeObjectURL(url);
  mostrarAlerta(`Orden de reposición exportada en CSV (${evaluados.length} ítems urgentes).`, 'success');
}

// Carga inicial automática
window.addEventListener('DOMContentLoaded', cargarDatosEjemplo);
