# Roadmap y estado de validación

Última actualización: **25 de diciembre de 2026**.

---

## 1. Porcentaje real del MVP

| Métrica | Valor | Qué mide |
|---|---:|---|
| **Media sin ponderar (12 áreas)** | **93 %** (`93.33 %`) | Promedio exacto (`1120 / 12`) de la tabla inferior |
| **Código implementado del MVP** | **~98 %** | Todas las pantallas, juegos progresivos, trazado multi-trazo, `AudioButton` simplificado, TTS natural y SQLite completos |
| **MVP listo para distribuir (ponderado)** | **~90–92 %** | Build **Android `preview` completada en EAS** + **iPhone físico validado**; solo faltan pruebas en dispositivo Android real y distribución iOS `preview`/tienda |

| Área | Progreso |
|---|---:|
| Fundaciones Expo y navegación | 100 % |
| Diseño nativo y componentes reutilizables | 100 % |
| Base de datos y repositorios | 95 % |
| Catálogo de letras, sílabas y actividades | 100 % |
| Experiencia infantil | 95 % |
| Perfil y preferencias | 95 % |
| Progreso y resumen | 90 % |
| Audio con voz del sistema (`expo-speech`) | 95 % |
| Pruebas automáticas unitarias | 85 % |
| Integración SQLite | 85 % |
| Validación en iOS y Android | 85 % |
| Distribución y contenido final | 95 % |

---

## 2. Resultado técnico confirmado (25 dic 2026)

- `pnpm typecheck`: **aprobado** (`0` errores).
- `pnpm exec eslint app src tests`: **`0` errores** (`3` advertencias previas: `audio-service.test.ts` y `require` de `node:sqlite`).
- `pnpm test`: **6 suites y 18 pruebas aprobadas**.
- `pnpm exec expo install --check`: compatible con Expo SDK 54 (`pnpm.overrides.expo-asset: "12.0.14"`).
- **iPhone físico (SDK 54 + Xcode 16.2):** **BUILD SUCCEEDED**, instalado y validado.
- **EAS Build Android (`--profile preview`):** **BUILD SUCCEEDED** (proyecto `@shadaibarraza/leo-traza-aventuras`, keystore en la nube, APK lista para instalar en dispositivo Android).
- **EAS Build iOS (`--profile preview`):** pendiente por autenticación de Apple Developer Portal (se requiere cuenta de pago Apple Developer / API Key para distribución interna en EAS; mientras tanto iOS funciona con build local vía Xcode 16.2).

---

## 3. Iteraciones completadas y pendientes

- **Iteración 1 — Estabilidad lógica y datos ✅:** recreación automática de perfil tras borrado, `completedRef`, limpieza de timers, `match` con distractores reales, `initial-sound` exploratorio, tracking de audio en sílabas y `duration_seconds` real en juegos.
- **Iteración 2 — Unificación documental ✅:** consolidación en `ARCHITECTURE.md`, `PRODUCT.md`, `ROADMAP.md` y corrección de sintaxis Mermaid.
- **Iteración 3 — Pruebas de integración SQLite ✅:** suite `tests/sqlite-integration.test.ts` con `node:sqlite` (`PRAGMA foreign_keys = ON`, `ON DELETE CASCADE`, transacciones, `getSummary`, `clearForChild`).
- **Iteración 4 — Validación en iPhone físico y mejoras de UX ✅:**
  - `AudioButton` con controles secundarios a `56 pt`.
  - `TracingBoard` multi-trazo con validación estricta (`tolerance = 12`, `≥ 70 %` de puntos cerca de la guía, `≥ 75 %` de vértices cubiertos).
  - Reproducción directa de audio al tocar cada sílaba en `Sílabas mágicas` (más botón `Explorar`).
  - Confirmación inmediata con `Alert.alert` y redirección a `/(child)` al guardar perfil.
  - Juegos progresivos y aleatorios: `find-letter` aleatorio, `build-word` (7 palabras: 3 y 4 letras), `missing-syllable` (5 niveles), `memory` (1 a 5 parejas en modos **Letras** y **Animales** con voz).
  - Pronunciación natural de sílabas en minúsculas (`"ma"`, `"pe"`, `"sa"`, ...), confirmada en iPhone físico.
  - En `Conoce la letra`: un solo botón de audio para vocales (evita duplicar nombre/fonema) y palabras clickeables con audio directo.
- **Iteración 5 — Distribución y cierre multiplataforma *(en progreso)*:**
  - Decisión formalizada: `expo-speech` (`es-MX`) queda como voz oficial del MVP.
  - `app.json` (`icon`, `splash`, `adaptiveIcon`) y `eas.json` preparados.
  - **Pendiente para 100 %:** generar/compilar `android/` (`pnpm exec expo prebuild --platform android`), ejecutar build interna distribuible con EAS (`eas build --profile preview`), prueba pedagógica con niñas/niños e ilustraciones/grabaciones opcionales post-MVP.

---

## 4. Riesgos abiertos

1. Carpeta `android/` aún no generada ni compilada/validada en emulador o dispositivo real.
2. Primer `eas build` interno (`preview`) aún no ejecutado.
3. Grabaciones humanas de voz e íconos finales de tienda quedan como mejora opcional post-MVP.
