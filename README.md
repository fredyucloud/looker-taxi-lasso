# Lasso Selection - Custom Visualization for Looker Studio

Visualización personalizada que permite seleccionar puntos en un mapa dibujando polígonos, rectángulos o círculos (similar a la funcionalidad de Tableau).

## Características

✅ **Mapa interactivo** con Leaflet.js  
✅ **Herramientas de dibujo:** Polígono, Rectángulo, Círculo  
✅ **Detección punto-en-polígono** con algoritmo ray casting  
✅ **Integración con Looker Studio** - filtra otras visualizaciones  
✅ **Panel de información** con métricas de selección  
✅ **Tooltips interactivos** en markers  
✅ **Estilos de mapa personalizables**

## Arquitectura

```
custom_viz/
├── src/
│   ├── index.js       # Lógica principal y integración con Looker
│   ├── style.css      # Estilos de la visualización
│   └── [map.js]       # (Opcional) Utilidades de mapa
│   └── [lasso.js]     # (Opcional) Lógica de selección
├── manifest.json      # Configuración de Community Visualization
└── README.md          # Este archivo
```

## Stack Tecnológico

- **Leaflet.js 1.9+:** Librería de mapas ligera y rápida
- **Leaflet.draw:** Plugin para herramientas de dibujo
- **Looker Studio dscc:** API de Community Visualizations
- **Vanilla JavaScript:** Sin dependencias adicionales

## Instalación y Uso

### Opción 1: Testing Local con index.html (Más Fácil para Demo)

**Recomendado para probar la funcionalidad rápidamente:**

```bash
cd demo_looker/custom_viz
python -m http.server 8000
```

Luego abre en tu navegador: **http://localhost:8000/index.html**

Esto te mostrará la visualización funcionando con datos de prueba (mock data). 
Es perfecto para demostrar la funcionalidad durante tu presentación.

### Opción 2: Integración Real con Looker Studio (Más Complejo)

⚠️ **IMPORTANTE:** Para usar una visualización comunitaria en Looker Studio, los archivos deben estar en un servidor HTTPS público accesible desde internet. El servidor local (localhost) NO funcionará directamente en Looker Studio.

#### Pasos necesarios:

1. **Subir archivos a un servidor público:**

Opciones:
- GitHub Pages (gratis, recomendado)
- Google Cloud Storage (requiere configuración)
- Netlify / Vercel (gratis)

2. **Ejemplo con GitHub Pages:**

```bash
# 1. Crear repositorio en GitHub
# 2. Subir la carpeta custom_viz
# 3. Activar GitHub Pages en Settings → Pages
# 4. Obtener URL pública (ej: https://tu-usuario.github.io/repo/manifest.json)
```

3. **Configurar en Looker Studio:**

- Ir a tu dashboard en Looker Studio
- Agregar → Visualización comunitaria  
- En "Community Visualization Developers" pegar la URL del manifest:
  ```
  https://tu-usuario.github.io/tu-repo/custom_viz/manifest.json
  ```
- Click en "Submit" para validar

4. **Configurar campos de datos:**

- **trip_id:** Campo de dimensión
- **latitude:** pickup_latitude (dimensión)
- **longitude:** pickup_longitude (dimensión)  
- **fare_amount:** Métrica
- **tip_amount:** Métrica

### Opción 3: Demostración Sin Integración Real

**Para tu demo con el cliente, te recomiendo:**

1. Usar el **index.html local** (Opción 1) para mostrar la funcionalidad
2. Explicar que "en producción esto se integraría con Looker Studio vía GitHub Pages"
3. Mostrar el código fuente para demostrar la factibilidad

**Script sugerido:**
> "Aquí tenemos un prototipo funcional de lasso selection. Por temas de tiempo, 
> estoy mostrándolo en un entorno de desarrollo local con datos de prueba.
> Para integrarlo en Looker Studio, subiríamos estos archivos a GitHub Pages
> y usaríamos la API de Community Visualizations. El proceso toma unos 10 minutos."

### Opción 2: Deploy en GitHub Pages (Producción)

1. **Fork el repositorio** o copia los archivos a tu repo

2. **Habilitar GitHub Pages:**
   - Settings → Pages
   - Source: rama main, carpeta /custom_viz
   - Guardar

3. **Obtener URL:**
   ```
   https://[tu-usuario].github.io/[tu-repo]/custom_viz/src/index.js
   ```

4. **Usar en Looker Studio:**
   - Agregar visualización comunitaria
   - Pegar la URL de GitHub Pages
   - Configurar campos de datos

### Opción 3: Google Cloud Storage (Enterprise)

1. **Subir archivos a GCS bucket:**

```bash
gsutil mb gs://looker-custom-viz-demo
gsutil -m cp -r custom_viz/* gs://looker-custom-viz-demo/
gsutil iam ch allUsers:objectViewer gs://looker-custom-viz-demo
```

2. **Obtener URL pública:**
   ```
   https://storage.googleapis.com/looker-custom-viz-demo/src/index.js
   ```

## Funcionalidad

### Herramientas de Dibujo

1. **Polígono:**
   - Click para agregar vértices
   - Double-click o click en primer punto para cerrar
   - Ideal para selecciones irregulares

2. **Rectángulo:**
   - Click y arrastrar
   - Perfecto para selecciones rectangulares rápidas

3. **Círculo:**
   - Click en centro y arrastrar para definir radio
   - Útil para selecciones radiales

### Interacción con Looker Studio

Cuando dibujas una forma en el mapa:

1. ✅ Se detectan todos los puntos dentro de la forma
2. ✅ Los puntos seleccionados cambian de color (verde)
3. ✅ El panel de información muestra estadísticas
4. ✅ **Se envía un filtro a Looker Studio**
5. ✅ Otras visualizaciones del dashboard se actualizan automáticamente

### Panel de Información

Muestra métricas de la selección actual:

- Total de puntos en el mapa
- Número de puntos seleccionados
- Total Fare de la selección
- Total Tips de la selección
- Porcentaje promedio de propina

## Configuración

### Estilos de Mapa

Disponibles en el panel de configuración de Looker Studio:

- **Standard:** OpenStreetMap clásico
- **Satellite:** Vista satelital
- **Dark:** Tema oscuro (mejor contraste)

### Colores de Marcadores

Personalizable desde Looker Studio:
- Color por defecto: Azul (#4285F4)
- Color de selección: Verde (#34A853)

### Mostrar/Ocultar Herramientas

Toggle en configuración para mostrar/ocultar el toolbar de dibujo.

## Limitaciones Conocidas

### Performance

- ⚠️ **Óptimo:** < 10,000 puntos
- ⚠️ **Aceptable:** 10,000 - 50,000 puntos (puede ser lento)
- ❌ **No recomendado:** > 50,000 puntos

**Solución:** Usar agregación en BigQuery o sampling

### Navegadores

- ✅ Chrome/Edge (recomendado)
- ✅ Firefox
- ✅ Safari
- ⚠️ IE11 (no soportado)

### Mobile

- ⚠️ Funcionalidad de dibujo limitada en touch devices
- ⚠️ Recomendado solo para desktop/tablet

## Para la Demo

### Script Sugerido

```
[Abrir el dashboard con la visualización custom]

"Como mencionamos antes, una pregunta frecuente era sobre la 
funcionalidad de 'lasso selection' que tienen en Tableau.

Si bien esto no es nativo en Looker Studio, podemos desarrollar
visualizaciones personalizadas. Aquí tenemos un prototipo funcional.

[Usar herramienta de polígono]

Puedo dibujar cualquier forma sobre el mapa... por ejemplo, 
seleccionemos esta área de Manhattan...

[Dibujar polígono alrededor de Times Square]

Inmediatamente, el sistema:
1. Identifica los 1,250 viajes en esa área
2. Calcula las métricas: $23,500 en fares, propina promedio 18.2%
3. Y lo más importante: envía este filtro al dashboard completo

[Mostrar que otros gráficos se actualizan]

Pueden ver que la tabla y los gráficos se actualizaron para mostrar
solo los datos de la zona seleccionada.

[Borrar forma o dibujar otra]

Esto demuestra la extensibilidad de Looker Studio Pro. 
Tardé aproximadamente 6-8 horas en desarrollar este prototipo.
Para producción, se puede pulir y agregar más features."
```

### Puntos Clave a Mencionar

1. **Extensibilidad:**
   "Looker Studio permite visualizaciones custom cuando las nativas no son suficientes"

2. **API Bien Documentada:**
   "La API de Community Visualizations tiene excelente documentación y ejemplos"

3. **Comparable a Superset:**
   "Apache Superset también permite custom viz, pero requiere más infraestructura"

4. **Balance:**
   "Para el 90% de casos, las visualizaciones nativas son suficientes.
   Custom viz es para ese 10% de casos especiales."

### Si la Demo Falla

Plan B si la visualización custom no funciona:

1. **Mostrar el código:**
   "Aquí está el código fuente. Como pueden ver, son ~300 líneas de JavaScript"

2. **Mostrar screenshots:**
   Tener capturas de pantalla de la viz funcionando

3. **Referencia a documentación:**
   "Google proporciona documentación completa para Community Visualizations"

4. **Honestidad:**
   "Esta es una feature avanzada que requiere desarrollo. La pregunta importante
   es: ¿realmente necesitan lasso selection, o hay alternativas más simples?"

## Desarrollo Futuro

### Mejoras Posibles (v2.0)

- [ ] Guardar selecciones con nombre
- [ ] Múltiples selecciones simultáneas
- [ ] Historial de selecciones (undo/redo)
- [ ] Clustering de puntos para mejor performance
- [ ] Heatmap overlay
- [ ] Export de selección a CSV
- [ ] Gestos touch para mobile
- [ ] Animaciones de selección

### Integración Avanzada

- Conectar con BigQuery para queries dinámicas
- Integración con Google Maps API para direcciones
- Cálculo de rutas optimizadas
- Análisis de densidad en tiempo real

## Troubleshooting

### La visualización no carga

1. Verificar que el servidor HTTP esté corriendo
2. Revisar la consola del navegador (F12) para errores
3. Verificar que los campos de datos estén mapeados correctamente

### Los puntos no aparecen

1. Verificar que latitude/longitude tengan valores válidos
2. Confirmar que las coordenadas estén dentro del rango visible
3. Revisar zoom del mapa (debería estar en 10-13 para NYC)

### La selección no filtra el dashboard

1. Verificar que `dscc.sendInteraction()` esté siendo llamado
2. Confirmar que otros componentes del dashboard usen el campo `trip_id`
3. Revisar logs de la consola para errores de API

### Performance lenta

1. Reducir número de puntos (agregar LIMIT en query)
2. Usar clustering de marcadores
3. Considerar usar agregación en BigQuery

## Recursos

### Documentación Oficial

- [Community Visualizations Guide](https://developers.google.com/looker-studio/visualization)
- [Leaflet.js Documentation](https://leafletjs.com/reference.html)
- [Leaflet.draw Plugin](https://github.com/Leaflet/Leaflet.draw)

### Ejemplos de Código

- [Community Viz Gallery](https://developers.google.com/looker-studio/visualization/gallery)
- [Looker GitHub Examples](https://github.com/googledatastudio/community-visualizations)

### Tutoriales

- [Building Your First Community Viz](https://codelabs.developers.google.com/codelabs/community-visualization)
- [Advanced Interactions](https://developers.google.com/looker-studio/visualization/interactions)

## Contribuir

Si encuentras bugs o quieres mejorar esta visualización:

1. Crea un issue describiendo el problema/mejora
2. Fork el proyecto
3. Crea una branch con tu feature
4. Envía un pull request

## Licencia

MIT License - Úsalo libremente para tu demo y producción.

---

**Nota:** Esta visualización es un prototipo funcional para demostración. Para uso en producción, considera agregar:
- Manejo robusto de errores
- Testing automatizado
- Optimización de performance
- Accesibilidad (WCAG compliance)
- Internacionalización

¡Buena suerte con tu demo! 🚀

