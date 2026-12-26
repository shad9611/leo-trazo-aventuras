# Leo & Traza Aventuras — Expo

Aplicación móvil educativa para iOS y Android. Este paquete Expo es una migración paralela; el proyecto Next.js que está en el directorio padre se conserva como referencia y no se modifica.

La interfaz admite orientación vertical y horizontal, con cuadrículas adaptables para tablet/web.

## Requisitos

- Node.js 20.19 o posterior (se recomienda Node 24 LTS).
- pnpm.
- Xcode para compilar iOS y Android Studio para compilar Android.
- Para builds de distribución, una cuenta y configuración EAS Build.

## Inicio

```sh
pnpm install
pnpm start
```

## Developer build en iOS

El proyecto está fijado en Expo SDK 54 para mantener compatibilidad con Xcode 16.2 y Swift 6.0.

Para abrir un simulador:

```sh
pnpm exec expo run:ios
```

Para generar o ejecutar la developer build en el iPhone físico conectado por USB:

```sh
pnpm exec expo run:ios --device
```

También puede utilizarse el alias del proyecto:

```sh
pnpm ios:device
```

Si aparece el selector de dispositivo, elige el iPhone. En Xcode puede ser necesario:

1. Abrir [LeoTrazaAventuras.xcworkspace](ios/LeoTrazaAventuras.xcworkspace).
2. Seleccionar el target `LeoTrazaAventuras`.
3. Entrar en **Signing & Capabilities**.
4. Activar **Automatically manage signing**.
5. Elegir el Apple ID y el Development Team.
6. Conectar el iPhone y confiar en la cuenta y el equipo de desarrollo.

Las developer builds requieren que el Metro/Expo server permanezca disponible durante el desarrollo.

Estado confirmado el 25 de diciembre de 2026:

- Expo SDK 54 compila y firma con Xcode 16.2.
- La developer build para iPhone físico terminó con `BUILD SUCCEEDED`.
- La app se instaló en el iPhone mediante `expo run:ios --device`.
- Las dependencias mantienen `expo-asset@12.0.14` como override de pnpm para evitar mezclar paquetes de SDK 58.

Si el equipo no encuentra `pod` en una nueva terminal, debe estar activo `mise` con Ruby 3.3:

```sh
eval "$(mise activate zsh)"
export LANG=en_US.UTF-8
export LC_ALL=en_US.UTF-8
pod --version
```

Para iPhone físico, inicia Metro y luego ejecuta la build nombrando el dispositivo:

```sh
REACT_NATIVE_PACKAGER_HOSTNAME=<IP_MAC> pnpm start -- --host lan
pnpm exec expo run:ios --device "<NOMBRE_IPHONE>"
```

La configuración local `ios/.xcode.env.local` evita que el bundle Debug escriba `ip.txt` dentro de la carpeta protegida de DerivedData.

Para validar que las dependencias nativas coinciden con el SDK:

```sh
pnpm exec expo install --check
pnpm typecheck
pnpm lint
pnpm test
```

Para abrir directamente Android:

```sh
pnpm android
```

Para builds de distribución se puede configurar EAS Build mediante `eas build`.

La vista previa web de desarrollo se inicia con `pnpm exec expo start --web`. Metro incluye el WebAssembly de SQLite mediante `metro.config.js`; al publicar una versión web, el servidor debe conservar las cabeceras COEP/COOP configuradas para Expo Router. La validación principal sigue siendo en iOS y Android.

## Incluido

- Catálogo local validado de A/E/I/O/U/M/P/S y de las 15 combinaciones MA–SU.
- Exploración de letra y sílaba, opciones de asociación, cuatro minijuegos y trazado táctil.
- Perfil local genérico opcionalmente editable, ajustes y progreso en SQLite.
- La voz se genera con `expo-speech` en español; actualmente no hay grabaciones de voz locales en los assets recibidos.
- Sin cuenta, backend, analítica de terceros ni recursos remotos obligatorios.

## Estructura

- `app/`: rutas Expo Router para la experiencia infantil y la zona de adultos.
- `src/modules/`: dominio, casos de uso, contenido y repositorios por módulo.
- `src/database/`: conexión administrada por `expo-sqlite` y migraciones versionadas.
- `src/bootstrap/`: composición explícita de dependencias.
- `tests/`: pruebas del dominio, validación de contenido y casos de uso.
- `docs/`: arquitectura y flujos por módulo, producto/pedagogía, guía visual PDF y roadmap.

## Compatibilidad del SDK

La base se fijó en Expo SDK 54 (`expo` 54.0.38), React Native 0.81.5 y React 19.1.0 para conservar compatibilidad con Xcode 16.2 y Swift 6.0. Las versiones de Expo Modules, Gesture Handler, Reanimated y Worklets corresponden al manifiesto `bundledNativeModules.json` de la rama SDK 54 de Expo. Al instalar, utiliza `expo install` (o `pnpm exec expo install`) para mantener la compatibilidad nativa y ejecuta `expo install --check`.

## Documentación

- [Arquitectura y flujos por módulo](docs/ARCHITECTURE.md)
- [Producto y modelo pedagógico](docs/PRODUCT.md)
- [Roadmap y estado de validación](docs/ROADMAP.md)
- [Guía visual de componentes (PDF)](docs/COMPONENTS_VISUAL.pdf)
