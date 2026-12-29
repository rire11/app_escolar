# App Escolar

PWA personal para llevar materias, horario, tareas y calificaciones. Funciona sin conexión y guarda todo en el propio dispositivo.

- **URL:** https://rire11.github.io/app_escolar/
- **Repositorio:** `rire11/app_escolar` (rama `main`)

## Archivos

| Archivo | Para qué sirve |
| --- | --- |
| `index.html` | Toda la aplicación (HTML, CSS, iconos y JS incrustados). No depende de CDNs. |
| `sw.js` | Service Worker: caché offline y aviso de actualizaciones. |
| `manifest.webmanifest` | Datos de instalación, colores y accesos directos. |
| `icon-192.png`, `icon-512.png`, `apple-touch-icon.png` | Iconos de la app instalada. |

## Instalar en el teléfono

1. Abre la URL en Chrome (Android) o Safari (iPhone).
2. Android: menú ⋮ → **Instalar aplicación** (o "Agregar a la pantalla principal").
3. iPhone: Compartir → **Agregar a la pantalla principal**.
4. Ábrela una vez con internet: a partir de ahí funciona sin conexión.

En la app instalada, mantén pulsado el icono para ver los accesos directos: **Nueva tarea**, **Nueva clase**, **Nueva nota** y **Ajustes**.

## Dónde se guardan los datos

Los datos viven **solo en el navegador de este dispositivo** (`localStorage`, clave `app_escolar_datos_v1`). No hay servidor ni cuenta: si borras los datos del sitio, cambias de teléfono o limpias el navegador, se pierden.

- **Ajustes → Respaldo y datos** permite exportar un archivo `.json` e importarlo en otro dispositivo.
- El respaldo incluye también el tema, el formato de hora y los umbrales.
- Haz un respaldo de vez en cuando, sobre todo antes de cambiar de teléfono.

## Integraciones (opcionales)

Se abren desde **Ajustes → Integraciones y sincronización**:

- **Obsidian:** exporta la información a notas Markdown.
- **Google Calendar:** añade las tareas y clases a tu calendario.
- **Nube (Google Drive):** sube y baja una copia de los datos.

## Funciones principales

- **Materias:** profesor, aula, icono y estadísticas por materia; renombrar y eliminar (con deshacer) sin romper horario, tareas ni notas.
- **Horario:** clases por día con validación de horas, día actual destacado y tarjeta "Hoy".
- **Tareas:** fecha y hora opcionales, grupos (Atrasadas, Hoy, Mañana, Próximas), completar con deshacer y barra de progreso.
- **Calificaciones:** ponderación por nota, promedio general y por materia, umbrales configurables (aprobado y excelente).
- **Ajustes:** tema claro / oscuro / automático, seis colores de acento, negro puro (AMOLED), alto contraste, tamaño de texto (85 %–125 %), formato de hora 12 h / 24 h, respaldo, importación y borrado local.

## Actualizar la app publicada

Los archivos de este directorio son los que se suben a GitHub Pages. Después de cambiar `index.html` u otro archivo:

1. Sube los archivos modificados a `main`.
2. Sube también `sw.js` con `CACHE_NAME` incrementado (ahora `app-escolar-pwa-v7`) para que los dispositivos descarten la caché anterior.
3. Al abrir la app con internet, la versión nueva se carga sola; si había una versión antigua abierta, se recarga una vez al tomar el control el Service Worker.

## Notas técnicas

- Sin dependencias externas en tiempo de ejecución: los iconos (Font Awesome) y los estilos (Tailwind compilado) van incrustados en `index.html`.
- `index.html` se genera a partir del proyecto de fuentes; edítalo directamente solo para retoques pequeños.
- El Service Worker nunca intercepta peticiones a otros orígenes ni métodos distintos de `GET`.
