# Arquitectura y flujos por módulo

Aplicación móvil **Leo & Traza Aventuras** (Expo SDK 54, Expo Router, React 19.1, React Native 0.81.5, TypeScript, Zod, `expo-sqlite`). El contenido pedagógico se compila como catálogo estático local; SQLite almacena únicamente perfil, preferencias y actividad del usuario.

---

## 1. Capas y estructura

```mermaid
flowchart TD
  UI["Expo Router (app/)"] --> UC["Casos de uso (application/)"]
  UI --> CAT["Catálogos estáticos (content/)"]
  UI --> COMP["Componentes compartidos (shared/components/)"]
  UC --> DOMAIN["Interfaces y entidades (domain/)"]
  DOMAIN -. "implementado por" .-> REPO["Repositorios SQLite (infrastructure/)"]
  REPO --> SQLITE[("expo-sqlite: leo-traza.db")]
  UI --> AUDIO["AudioService"]
  AUDIO --> SPEECH["expo-speech es-MX"]
  AUDIO --> LOCAL["expo-audio para assets locales futuros"]
  UI --> SVG["TracingBoard (react-native-svg)"]
  COMP --> THEME["Tema (shared/theme/)"]
```

`src/bootstrap/dependencies.ts` compone los repositorios e inyecta los casos de uso mediante `AppProvider`. Las pantallas no ejecutan SQL directamente.

```text
leo-traza-aventuras/
├── app/                 # 17 rutas Expo Router: (child)/ y (parent)/
├── src/
│   ├── bootstrap/       # Composición explícita de dependencias
│   ├── database/        # Migration runner y migraciones versionadas
│   ├── modules/         # 8 módulos: activities, audio, child-profile, letters, progress, settings, syllables, tracing
│   └── shared/          # AppProvider, componentes reutilizables y tema
├── tests/               # Pruebas unitarias y de integración
└── docs/                # ARCHITECTURE.md, PRODUCT.md, ROADMAP.md, COMPONENTS_VISUAL.pdf
```

---

## 2. Inicialización y navegación

```mermaid
sequenceDiagram
  participant Root as RootLayout
  participant SQLite as SQLiteProvider
  participant Migration as migrateDatabase
  participant Provider as AppProvider
  participant UC as Casos de uso
  participant Router as Expo Router

  Root->>SQLite: Abrir leo-traza.db
  SQLite->>Migration: PRAGMA foreign_keys = ON y migraciones pendientes
  Migration-->>SQLite: Esquema actualizado
  SQLite->>Provider: Entregar base de datos
  Provider->>UC: getOrCreateProfile + getSoundPreference (Promise.all)
  UC-->>Provider: Perfil y preferencia
  Provider->>Router: Habilitar navegación
```

Si la inicialización falla, `Navigation` muestra estado de carga o error y bloquea el paso a las rutas. Al cambiar de ruta (`usePathname`), se invoca `audioService.stop()`.

```mermaid
flowchart LR
  ROOT["/"] --> CHILD["/(child)"]
  CHILD --> LETTERS["/letters"]
  LETTERS --> LETTERDETAIL["/letters/[letterId]"]
  CHILD --> SYLLABLES["/syllables"]
  SYLLABLES --> SYLLABLEDETAIL["/syllables/[syllableId]"]
  CHILD --> TRACE["/tracing/a"]
  CHILD --> GAMES["/games"]
  GAMES --> GAMEDETAIL["/games/[gameId]"]
  LETTERDETAIL --> ACTIVITY["/activities/[activityId]"]
  LETTERDETAIL --> LETTERTRACE["/tracing/[letterId]"]
  LETTERDETAIL --> SYLLABLEDETAIL
  SYLLABLEDETAIL --> ACTIVITY
  CHILD --> PARENT["/(parent)"]
  PARENT --> PROFILE["/profile"]
  PARENT --> PROGRESS["/progress"]
  PARENT --> SETTINGS["/settings"]
```

---

## 3. Flujos por módulo

### 3.1 Actividades (`activities`)

Contratos discriminados con Zod (`LearningActivity`). Tipos soportados: `listen`, `identify`, `match`, `initial-sound`, `trace`, `syllable-explore`.

- `match`: presenta 1 palabra objetivo + 2 distractores de otras letras y pista en audio.
- `initial-sound`: exploración guiada de palabras con audio y botón de cierre (`¡Terminé de escuchar!`).
- `completedRef` impide doble registro de `activity_completed` / `trace_completed` por toques rápidos.

```mermaid
flowchart TD
  OPEN["Abrir /activities/[activityId]"] --> START["Registrar activity_started"]
  START --> TYPE{"Tipo de actividad"}
  TYPE -->|"listen, initial-sound, syllable-explore"| EXPLORE["Escuchar audios y confirmar"]
  TYPE -->|"identify, match"| QUIZ["Elegir opción"]
  TYPE -->|"trace"| BOARD["TracingBoard SVG"]
  QUIZ --> CHECK{"¿Correcto?"}
  CHECK -->|"No"| RETRY["Mensaje positivo y reintentar"]
  RETRY --> QUIZ
  CHECK -->|"Sí"| COMPLETE["Registrar activity_completed"]
  EXPLORE --> COMPLETE
  BOARD --> TRACEOK{"¿Sigue la guía?"}
  TRACEOK -->|"No"| TRACERETRY["Mensaje positivo y reintentar"]
  TRACERETRY --> BOARD
  TRACEOK -->|"Sí"| TRACECOMP["Registrar trace_completed"]
```

### 3.2 Trazado (`tracing`)

`TracingBoard` soporta **múltiples trazos** (`strokes: TracePoint[][]`) para dibujar letras por partes sin reiniciar el lienzo. Normaliza los puntos táctiles a `[0, 100]`, renderiza cada trazo en su propio `<Path>` SVG y valida con `isTraceNearGuide` (`tolerance = 12`, `≥ 70 %` de puntos cerca de la guía y `≥ 75 %` de vértices cubiertos). En pantallas horizontales o bajas se oculta la barra inferior para maximizar el área de dibujo.

```mermaid
sequenceDiagram
  participant Child as Niño
  participant Board as TracingBoard
  participant Geo as isTraceNearGuide
  participant UC as RegisterLearningEvent
  participant DB as SQLite

  Child->>Board: Dibuja sobre la guía
  Child->>Board: Presiona ¡Listo!
  Board->>Geo: Comparar puntos normalizados
  alt Válido
    Geo-->>Board: Aprobado
    Board->>UC: trace_completed
    UC->>DB: Evento + upsert learning_progress
    Board-->>Child: Celebración + siguiente letra
  else Insuficiente o desviado
    Geo-->>Board: Rechazado
    Board-->>Child: Mensaje alentador + reintento
  end
```

### 3.3 Audio (`audio`)

`AudioService` reproduce recursos locales con `expo-audio` si `asset.source` existe; en caso contrario usa síntesis `expo-speech` (`es-MX`, velocidad `0.78`).

```mermaid
flowchart TD
  PRESS["Presionar AudioButton"] --> PREF{"¿soundEnabled?"}
  PREF -->|"No"| NOOP["No reproducir"]
  PREF -->|"Sí"| LOG["Registrar audio_played si hay onPlayed"]
  LOG --> SRC{"¿Asset local?"}
  SRC -->|"Sí"| PLAYER["expo-audio"]
  SRC -->|"No"| TTS["expo-speech es-MX"]
  PLAYER --> STATE["Estado visual Escuchando..."]
  TTS --> STATE
  STATE --> LEAVE["Al cambiar ruta: stop()"]
```

### 3.4 Juegos (`games`)

Cuatro minijuegos bajo `/games/[gameId]`, todos con **inicio aleatorio** y medición real de `durationSeconds` en `game_results`:

- `find-letter`: letra objetivo y 2 distractores aleatorios en cada ronda.
- `build-word`: 7 palabras progresivas (`SOL`, `OSO`, `UVA` → `MESA`, `PATO`, `SOPA`, `MANO`), con distractor mezclado y reinicio automático al fallar.
- `missing-syllable`: 5 retos de dificultad creciente en orden aleatorio y opciones revueltas.
- `memory`: 1 a 5 parejas progresivas en modos **`ABC Letras`** y **`🐾 Animales`** (con pronunciación automática del nombre al voltear cada carta).

```mermaid
flowchart TD
  OPEN["Abrir /games/[gameId]"] --> VALID{"¿gameId válido?"}
  VALID -->|"No"| NA["Juego no disponible"]
  VALID -->|"Sí"| START["startedAtRef = Date.now + activity_started"]
  START --> PLAY["Interacción"]
  PLAY --> WIN{"¿Completó reto?"}
  WIN -->|"No"| RETRY["Mensaje positivo o reinicio"]
  RETRY --> PLAY
  WIN -->|"Sí"| FINISH["activity_completed + durationSeconds"]
  FINISH --> RESULT["Insertar game_results"]
```

### 3.5 Perfil, ajustes y zona adulta (`child-profile`, `settings`)

- La zona adulta exige pulsación larga de `900 ms` (barrera accidental, **no** autenticación de seguridad).
- Al eliminar el perfil desde `/settings`, se borran el perfil y sus datos en cascada (`ON DELETE CASCADE`) y **se recrea de inmediato un perfil `Explorador` vacío** para evitar estados `profile = null`.
- `app_settings` guarda preferencias globales (`sound_enabled`).

```mermaid
sequenceDiagram
  participant Adult as Adulto
  participant Gate as Zona adultos 900ms
  participant Settings as Ajustes y Perfil
  participant DB as SQLite

  Adult->>Gate: Mantener presionado
  Gate-->>Adult: Mostrar Perfil, Progreso y Ajustes
  Adult->>Settings: Editar nombre o sonido
  Settings->>DB: Actualizar child_profiles y app_settings
  Adult->>Settings: Eliminar perfil y progreso
  Settings->>DB: DELETE child_profiles CASCADE
  Settings->>DB: Crear nuevo perfil Explorador
```

### 3.6 Progreso (`progress`)

Cada escritura en `learning_events` y su agregado en `learning_progress` (y `game_results` si es juego completado) ocurre dentro de una transacción.

- `attempts` incrementa con `activity_started`.
- `completions` incrementa con `activity_completed` y `trace_completed`.
- `getSummary()` ejecuta en paralelo el resumen de `learning_events` y la suma real `game_results.duration_seconds` (`gameDurationSeconds`).
- `activity_key` usa `event.letterId ?? event.activityId` (suficiente mientras haya 1 actividad por tipo y por letra).

---

## 4. Base de datos SQLite

Migración actual: versión `1` en [001_initial.ts](file:///Users/elohimshadaibarrazarosas/Developer/educational-app/leo-traza-aventuras/src/database/migrations/001_initial.ts). `migrateDatabase` activa `PRAGMA foreign_keys = ON` en cada apertura y aplica migraciones pendientes dentro de transacciones usando `PRAGMA user_version`.

```mermaid
erDiagram
  child_profiles ||--o{ learning_progress : aggregates
  child_profiles ||--o{ learning_events : records
  child_profiles ||--o{ game_results : records

  child_profiles {
    TEXT id PK
    TEXT name
    TEXT birth_date
    TEXT avatar
    TEXT created_at
    TEXT updated_at
  }
  learning_progress {
    TEXT id PK
    TEXT child_id FK
    TEXT activity_type
    TEXT activity_key
    INTEGER attempts
    INTEGER completions
    TEXT last_played_at
    TEXT created_at
    TEXT updated_at
  }
  learning_events {
    TEXT id PK
    TEXT child_id FK
    TEXT letter_id
    TEXT activity_id
    TEXT event_type
    TEXT metadata
    TEXT created_at
  }
  game_results {
    TEXT id PK
    TEXT child_id FK
    TEXT game_key
    INTEGER duration_seconds
    INTEGER completed
    TEXT metadata
    TEXT played_at
  }
  app_settings {
    TEXT key PK
    TEXT value
    TEXT updated_at
  }
```

- `child_profiles` es padre con `ON DELETE CASCADE`.
- `UNIQUE(child_id, activity_type, activity_key)` evita duplicar agregados.
- `game_results.duration_seconds` guarda segundos reales medidos (o `NULL` si no aplica).
- IDs UUID y marcas de tiempo ISO 8601 UTC se generan en la capa de aplicación.
- `metadata` solo admite contexto mínimo y tipado, nunca datos personales.

---

## 5. Modelo de contenido y componentes compartidos

### Contenido estático (`letters`, `syllables`, `activities`)

- Contratos Zod en `src/modules/letters/domain/letter.ts` y `src/modules/activities/domain/activity.ts`.
- 8 letras (`A, E, I, O, U, M, P, S`), 24 palabras (3 por letra con emoji local), 15 sílabas (`M/P/S × A/E/I/O/U`) y 43 actividades generadas (40 base + 3 `syllable-explore`).
- Para añadir una letra o palabra: validar inicial tras normalizar tildes, actualizar catálogos/esquemas Zod, añadir assets locales si existen (sin URLs remotas) y correr pruebas.

### Componentes compartidos (`src/shared/components/`)

| Componente | Responsabilidad |
|---|---|
| `Page` | Safe area, scroll opcional, ancho máximo y modo compacto horizontal |
| `Heading` | Encabezado tipográfico consistente |
| `ContentCard` | Contenedor de contenido |
| `ActionButton` | Acción primaria o secundaria |
| `HomeButton` | Retorno rápido al inicio en trazado horizontal |
| `AudioButton` | Botón táctil (`≥ 56 pt`) con estado visual `"Escuchando..."` sin saltos de layout |
| `BottomNavigation` | Navegación Inicio ↔ Adultos (oculta en trazado horizontal) |

Tokens de diseño centralizados en `src/shared/theme/colors.ts` y `src/shared/theme/spacing.ts`. Guía visual exportada en [COMPONENTS_VISUAL.pdf](file:///Users/elohimshadaibarrazarosas/Developer/educational-app/leo-traza-aventuras/docs/COMPONENTS_VISUAL.pdf).

> Nota táctil: todos los controles principales, incluido `AudioButton`, cumplen un objetivo mínimo de `56 pt`.
