import { useSQLiteContext } from "expo-sqlite";
import {
  createContext,
  useContext,
  useCallback,
  useEffect,
  useMemo,
  useState,
  type PropsWithChildren,
} from "react";
import type { ChildProfile } from "../../modules/child-profile/domain/child-profile";
import {
  createDependencies,
  type AppDependencies,
} from "../../bootstrap/dependencies";

interface AppContextValue {
  dependencies: AppDependencies;
  profile: ChildProfile | null;
  soundEnabled: boolean;
  loading: boolean;
  error: string | null;
  setProfile: (profile: ChildProfile | null) => void;
  setSoundEnabled: (enabled: boolean) => Promise<void>;
}

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: PropsWithChildren) {
  const database = useSQLiteContext();
  const dependencies = useMemo(() => createDependencies(database), [database]);
  const [profile, setProfile] = useState<ChildProfile | null>(null);
  const [soundEnabled, setSoundEnabledState] = useState(true);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    Promise.all([
      dependencies.getOrCreateProfile.execute(),
      dependencies.getSoundPreference.execute(),
    ])
      .then(([currentProfile, soundPreference]) => {
        if (active) {
          setProfile(currentProfile);
          setSoundEnabledState(soundPreference);
        }
      })
      .catch((cause: unknown) => {
        if (active) {
          setError(
            cause instanceof Error
              ? cause.message
              : "No se pudo abrir el perfil local.",
          );
        }
      })
      .finally(() => {
        if (active) {
          setLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, [dependencies]);

  const setSoundEnabled = useCallback(
    async (enabled: boolean) => {
      await dependencies.setSoundPreference.execute(enabled);
      setSoundEnabledState(enabled);
    },
    [dependencies],
  );

  const value = useMemo(
    () => ({
      dependencies,
      profile,
      soundEnabled,
      loading,
      error,
      setProfile,
      setSoundEnabled,
    }),
    [dependencies, profile, soundEnabled, loading, error, setSoundEnabled],
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp(): AppContextValue {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error("useApp debe utilizarse dentro de AppProvider.");
  }
  return context;
}
