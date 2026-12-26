# Producto y modelo pedagógico

## 1. Propósito y público objetivo

**Leo & Traza Aventuras** es una aplicación móvil educativa para niñas y niños de **3 a 4 años** enfocada en exploración oral, visual y táctil: reconocimiento de letras, sonidos iniciales, sílabas, trazado guiado y minijuegos breves.

Convive como subproyecto Expo paralelo al sitio web Next.js situado en el directorio padre, sin modificarlo.

## 2. Principios del producto

- **Local-first y privacidad total:** sin cuentas, sin backend, sin analítica y sin transmisión de datos personales.
- **Sin penalizaciones:** sin puntuaciones, vidas, cronómetros obligatorios ni etiquetas diagnósticas.
- **Retroalimentación positiva:** los intentos fallidos muestran ánimo, pistas y oportunidad de reintentar.
- **Accesible y adaptable:** orientación vertical y horizontal, cuadrículas adaptables para teléfono/tablet y objetivos táctiles grandes (`≥ 56 pt` en acciones principales).
- **Barrera parental accidental:** pulsación larga de `900 ms` para evitar entradas involuntarias (no constituye seguridad ni autenticación).

## 3. Alcance del MVP

| Elemento | Cantidad |
|---|---:|
| Letras | 8 (`A, E, I, O, U, M, P, S`) |
| Vocales / Consonantes | 5 / 3 |
| Palabras locales | 24 (3 por letra, representadas con emoji local) |
| Sílabas | 15 (`MA–MU`, `PA–PU`, `SA–SU`) |
| Actividades generadas | 43 (`40` base + `3` de sílabas) |
| Minijuegos | 4 (`find-letter`, `build-word`, `missing-syllable`, `memory`) |
| Tablas SQLite | 5 |
| Archivos de ruta | 17 |

## 4. Áreas pedagógicas y voz

- Reconocimiento de letras y nombres.
- Escucha de fonemas y asociación con palabras iniciales (validadas tras normalizar tildes).
- Exploración silábica (`M/P/S` combinadas con vocales).
- Coordinación visomotora mediante trazado guiado tolerante.
- Refuerzo lúdico con selección, construcción de palabras y memoria.

**Decisión de voz del MVP:** `expo-speech` (`es-MX`, velocidad moderada `0.78`, sílabas en minúsculas para evitar deletreo robótico) queda formalizada como **voz oficial del MVP**, ya validada en iPhone físico. La arquitectura con `AudioService` + `expo-audio` permite incorporar grabaciones locales revisadas como mejora opcional post-MVP.

## 5. Criterios de aceptación del MVP

- [x] iOS compila, firma, instala y valida recorridos en iPhone físico con Expo SDK 54 y Xcode 16.2.
- [x] Persistencia SQLite, migraciones, claves foráneas, reinicio y borrado cubiertos por suite de integración (`node:sqlite`).
- [x] Recorrido infantil completo (letras con palabras clickeables, sílabas con audio directo, actividades, trazado multi-trazo estricto y 4 juegos progresivos/aleatorios con modo Animales).
- [x] Recorrido adulto completo (perfil con alerta y redirección, progreso con duración real, ajustes y recreación automática de perfil).
- [x] Voz española real validada en iPhone físico y decisión formal de usar `expo-speech` en el MVP.
- [x] `app.json` (`icon`, `splash`, `adaptiveIcon`) y `eas.json` preparados.
- [x] Build interna Android generada con EAS (`eas build --platform android --profile preview`).
- [ ] Prueba física del APK en un dispositivo Android real.
- [ ] Build iOS distribuible en EAS (opcional mientras se firma/instala con Xcode 16.2; requiere Apple Developer Program).
