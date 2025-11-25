# 🚀 Deployment a GitHub Pages - Paso a Paso

## Paso 1: Crear Repositorio en GitHub

1. Ir a https://github.com/new
2. **Repository name:** `looker-taxi-lasso` (o el nombre que prefieras)
3. **Description:** "NYC Taxi Map with Lasso Selection for Looker Studio"
4. **Public** (debe ser público para GitHub Pages gratis)
5. ❌ NO marcar "Add a README file"
6. Click **"Create repository"**

## Paso 2: Subir Archivos

Desde PowerShell en Windows:

```powershell
# 1. Ir al directorio custom_viz
cd E:\local_development\macal\demo_looker\custom_viz

# 2. Inicializar git (si no está inicializado)
git init

# 3. Agregar todos los archivos
git add .

# 4. Hacer commit
git commit -m "Initial commit: NYC Taxi Lasso Selection visualization"

# 5. Conectar con tu repo de GitHub (reemplaza TU-USUARIO)
git remote add origin https://github.com/TU-USUARIO/looker-taxi-lasso.git

# 6. Cambiar a branch main
git branch -M main

# 7. Push a GitHub
git push -u origin main
```

## Paso 3: Activar GitHub Pages

1. En tu repositorio de GitHub, ir a **Settings** (⚙️)
2. En el menú lateral, click en **Pages**
3. En "Source", seleccionar:
   - **Branch:** `main`
   - **Folder:** `/ (root)`
4. Click **"Save"**
5. Esperar 2-3 minutos para que se despliegue

## Paso 4: Obtener URL del Manifest

Tu URL será:

```
https://TU-USUARIO.github.io/looker-taxi-lasso/manifest.json
```

**Ejemplo:**
Si tu usuario es `fredysmith`, la URL sería:
```
https://fredysmith.github.io/looker-taxi-lasso/manifest.json
```

## Paso 5: Probar la URL

Abre en tu navegador:
```
https://TU-USUARIO.github.io/looker-taxi-lasso/manifest.json
```

Deberías ver el contenido del manifest.json

## Paso 6: Agregar a Looker Studio

1. Ir a tu dashboard en Looker Studio
2. Click **"Agregar"** → **"Visualización comunitaria"**
3. En la pantalla de Community Visualization Developers:
   - **Manifest path:** Pegar tu URL del manifest.json
   - Click **"Submit"**
4. Si valida correctamente, verás "Manifest is valid"
5. Click **"Agregar al informe"**

## Paso 7: Configurar Campos de Datos

Una vez agregada la visualización:

1. **Dimensión - trip_id:** Mapear a tu campo `trip_id`
2. **Dimensión - latitude:** Mapear a `pickup_latitude`
3. **Dimensión - longitude:** Mapear a `pickup_longitude`
4. **Métrica - fare_amount:** Mapear a `fare_amount`
5. **Métrica - tip_amount:** Mapear a `tip_amount`

## Paso 8: ¡Usar el Lasso Selection!

Ya puedes:
- ✅ Dibujar polígonos en el mapa
- ✅ Seleccionar puntos
- ✅ Filtrar todo el dashboard

---

## 🔧 Troubleshooting

### "Manifest not found" (404)

**Causa:** GitHub Pages aún no se desplegó
**Solución:** Espera 2-3 minutos más y vuelve a intentar

### "CORS Error" en consola

**Causa:** Configuración de CORS
**Solución:** Asegúrate de que el repo sea público

### "Invalid manifest"

**Causa:** Errores en el archivo manifest.json
**Solución:** Verifica que el archivo esté bien formado (JSON válido)

### No aparecen los puntos en el mapa

**Causa:** Campos no mapeados correctamente
**Solución:** Verifica que latitude/longitude estén mapeados a los campos correctos

---

## 🔄 Actualizar la Visualización

Si haces cambios al código:

```powershell
cd E:\local_development\macal\demo_looker\custom_viz

git add .
git commit -m "Descripción de cambios"
git push
```

Espera 2-3 minutos para que GitHub Pages se actualice.

---

## 📝 Notas Importantes

- ✅ El repositorio DEBE ser público para GitHub Pages gratis
- ✅ La URL del manifest es: `https://TU-USUARIO.github.io/REPO-NAME/manifest.json`
- ✅ Los cambios en GitHub Pages toman 2-3 minutos en reflejarse
- ✅ Puedes probar la visualización primero en: `https://TU-USUARIO.github.io/REPO-NAME/index.html`

---

**¿Todo listo?** 🚀 ¡A cerrar esa venta!

