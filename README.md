
# StockGuard AI — Simulador Inteligente de Reposición e Inventario Crítico

Aplicación web interactiva para la gestión proactiva de inventarios industriales y mineros mediante cálculo probabilístico de **Stock de Seguridad (SS)**, **Punto de Reorden (ROP)**, **clasificación ABC de Pareto**, diagnóstico ejecutivo automatizado y exportación de órdenes sugeridas en CSV.

## Despliegue en Vivo
- **Aplicación Web (GitHub Pages):** https://secundinorodriguez-ux.github.io/stockguard-ai/
- **Repositorio de Código:** https://github.com/secundinorodriguez-ux/stockguard-ai

## Arquitectura y Tecnologías
- **Frontend:** HTML5 semántico, CSS3 responsivo con diseño ejecutivo y Vanilla JavaScript (ES6+).
- **Modelo Matemático:**
  - Stock de Seguridad: $SS = Z \cdot \sigma_d \cdot \sqrt{LT}$
  - Punto de Reorden: $ROP = (d \cdot LT) + SS$
  - Clasificación ABC por valor de consumo anualizado (Pareto 80% / 15% / 5%).
- **Datos:** Dataset preconfigurado de 10 SKUs críticos (`datos_ejemplo.json`), carga de archivos CSV/JSON personalizados y persistencia local (`localStorage`).

## Estructura del Proyecto
- `index.html`: Interfaz principal, panel KPI, simulador de parámetros y tabla de control.
- `styles.css`: Sistema visual limpio con indicadores de riesgo (`Crítico`, `Alerta`, `Óptimo`).
- `app.js`: Motor de cálculo estadístico, algoritmo ABC, diagnósticos y exportación CSV.
- `datos_ejemplo.json`: Portafolio inicial de 10 repuestos e insumos operativos.
- `README.md`: Documentación técnica del sistema.
