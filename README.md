# Leo & Traza Aventuras

![Expo SDK 54](https://img.shields.io/badge/Expo-SDK%2054-000020?logo=expo&logoColor=white)
![React Native 0.81](https://img.shields.io/badge/React%20Native-0.81.5-61DAFB?logo=react&logoColor=black)
![TypeScript](https://img.shields.io/badge/TypeScript-5.9-3178C6?logo=typescript&logoColor=white)
![SQLite](https://img.shields.io/badge/SQLite-Local--first-003B57?logo=sqlite&logoColor=white)
![Tests](https://img.shields.io/badge/Tests-6%20suites%20%7C%2018%20passed-2ea44f)
![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)

Aplicación móvil educativa **offline-first** para niñas y niños de **3 a 4 años** construida con **Expo**, **React Native**, **TypeScript**, **Zod** y **SQLite**. Acompaña el reconocimiento de letras, sonidos iniciales, sílabas, trazado táctil multi-trazo y minijuegos progresivos — sin cuentas, sin anuncios, sin analítica y con privacidad local total.

---

## Capturas (validadas en iPhone físico)

<table>
  <tr>
    <td align="center"><b>Conoce la letra</b></td>
    <td align="center"><b>Sílabas mágicas</b></td>
    <td align="center"><b>Perfil infantil</b></td>
  </tr>
  <tr>
    <td><img src="docs/screenshots/conoce-la-letra.jpg" alt="Conoce la letra" width="220" /></td>
    <td><img src="docs/screenshots/silabas-magicas.jpg" alt="Sílabas mágicas" width="220" /></td>
    <td><img src="docs/screenshots/perfil-infantil.jpg" alt="Perfil infantil" width="220" /></td>
  </tr>
  <tr>
    <td align="center"><b>Memoria de letras</b></td>
    <td align="center"><b>Completa la sílaba</b></td>
    <td align="center"><b>Android Preview</b></td>
  </tr>
  <tr>
    <td><img src="docs/screenshots/memoria-de-letras.jpg" alt="Memoria de letras" width="220" /></td>
    <td><img src="docs/screenshots/completa-la-silaba.jpg" alt="Completa la sílaba" width="220" /></td>
    <td align="center">
      APK listo en EAS Build:<br /><br />
      <a href="https://expo.dev/accounts/shadaibarraza/projects/leo-traza-aventuras/builds/d76130f2-2c66-4882-80f2-015ca0a47c50">Descargar / instalar preview Android</a>
    </td>
  </tr>
</table>

---

## Funcionalidades del MVP (`v0.1.0-mvp`)

- **Catálogo local validado con Zod:** 8 letras (`A, E, I, O, U, M, P, S`), 24 palabras locales con audio directo, 15 sílabas (`MA–MU`, `PA–PU`, `SA–SU`) y 43 actividades generadas.
- **Voz en español natural:** síntesis local `expo-speech` (`es-MX`) con pronunciación natural de sílabas en minúsculas y `AudioButton` táctil (`≥ 56 pt`) sin saltos de diseño.
- **Trazado táctil multi-trazo:** tablero SVG (`TracingBoard`) que permite levantar el dedo y escribir por partes, con validación estricta de proximidad y cobertura para evitar falsos positivos.
- **4 minijuegos progresivos y aleatorios:**
  - *Encuentra la letra* (objetivo y distractores aleatorios).
  - *Construye una palabra* (7 palabras progresivas de 3 a 4 letras con distractor y reinicio automático al fallar).
  - *Completa la sílaba* (5 niveles progresivos en orden y opciones aleatorias).
  - *Memoria de letras y animales* (1 a 5 parejas en modos **ABC Letras** y **Animales** con pronunciación al voltear).
- **Zona adulta (barrera accidental de `900 ms`):** edición de perfil con confirmación y redirección, resumen de progreso con duración real de juegos (`game_results.duration_seconds`), preferencias de sonido, reinicio y borrado con recreación automática del perfil `Explorador`.
- **Arquitectura modular y SQLite local:** separación en dominio, aplicación, infraestructura y presentación, con migraciones versionadas, `PRAGMA foreign_keys = ON` y `ON DELETE CASCADE`.
- **Orientación adaptable:** soporte vertical y horizontal para teléfonos y tablets.

---

## Estado del proyecto

- **Código implementado del MVP:** ~98 %
- **Media sin ponderar (12 áreas):** 93 % (`88.75 %` → `93.33 %` tras Android EAS Build)
- **MVP listo para distribuir (ponderado):** ~90–92 %
- **Validación automática:** `typecheck` (0 errores), `eslint` (0 errores) y `jest` (**6 suites / 18 pruebas aprobadas**, incluyendo integración SQLite real con `node:sqlite`).
- **Build Android (`eas build --profile preview`):** completada en la nube (`BUILD SUCCEEDED`).
- **Build iOS físico (Xcode 16.2 + SDK 54):** completada, firmada e instalada en iPhone.

---

## Requisitos

- Node.js 20.19 o posterior (se recomienda Node 24 LTS).
- `pnpm`.
- Xcode 16.2 para compilar iOS localmente (y Android Studio opcional si deseas compilar Android sin EAS).

## Inicio rápido

```sh
pnpm install
pnpm start
```

### Validación de calidad

```sh
pnpm exec expo install --check
pnpm typecheck
pnpm exec eslint app src tests
pnpm test
```

## Developer build en iOS

El proyecto está fijado en Expo SDK 54 (`expo` 54.0.38, React Native 0.81.5, React 19.1.0, `pnpm.overrides.expo-asset: "12.0.14"`) para mantener compatibilidad con Xcode 16.2 y Swift 6.0.

Si la terminal no encuentra `pod`, activa `mise` con Ruby 3.3:

```sh
eval "$(mise activate zsh)"
export LANG=en_US.UTF-8
export LC_ALL=en_US.UTF-8
pod --version
```

Para compilar en simulador o iPhone físico:

```sh
pnpm exec expo run:ios
pnpm ios:device
```

Para iPhone físico con Metro en red local:

```sh
REACT_NATIVE_PACKAGER_HOSTNAME=<IP_MAC> pnpm start -- --host lan
pnpm exec expo run:ios --device "<NOMBRE_IPHONE>"
```

La configuración local `ios/.xcode.env.local` evita que el bundle Debug escriba `ip.txt` dentro de DerivedData.

## Builds en la nube (EAS Build)

```sh
pnpm dlx eas-cli login
pnpm dlx eas-cli build --platform android --profile preview
```

> Nota: iOS en dispositivo físico mediante distribución interna en EAS requiere una cuenta **Apple Developer Program** de pago. Con Apple ID gratuito se puede instalar directamente desde Xcode (`pnpm ios:device`).

## Vista previa web

```sh
pnpm exec expo start --web
```

Metro incluye WebAssembly de SQLite mediante `metro.config.js`; al publicar una versión web deben conservarse las cabeceras COEP/COOP configuradas para Expo Router.

---

## Estructura

```text
leo-traza-aventuras/
├── app/           # Rutas Expo Router para (child) y (parent)
├── src/
│   ├── bootstrap/ # Inyección explícita de dependencias
│   ├── database/  # Conexión expo-sqlite y migraciones versionadas
│   ├── modules/   # 8 módulos: activities, audio, child-profile, letters, progress, settings, syllables, tracing
│   └── shared/    # AppProvider, componentes reutilizables y tema
├── tests/         # Pruebas unitarias y de integración SQLite
└── docs/          # ARCHITECTURE.md, PRODUCT.md, ROADMAP.md, COMPONENTS_VISUAL.pdf y screenshots/
```

## Documentación

- [Arquitectura y flujos por módulo](docs/ARCHITECTURE.md)
- [Producto y modelo pedagógico](docs/PRODUCT.md)
- [Roadmap y estado de validación](docs/ROADMAP.md)
- [Guía visual de componentes (PDF)](docs/COMPONENTS_VISUAL.pdf)

## Licencia

Distribuido bajo la licencia [MIT](LICENSE).
