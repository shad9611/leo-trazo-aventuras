import { useCallback, useEffect, useRef, useState } from "react";
import {
  PanResponder,
  StyleSheet,
  Text,
  View,
  type PanResponderInstance,
  useWindowDimensions,
} from "react-native";
import Svg, { Path, Polyline } from "react-native-svg";
import { isTraceNearGuide } from "../domain/trace-geometry";
import { colors } from "../../../shared/theme/colors";
import { ActionButton } from "../../../shared/components/ActionButton";

export interface TracePoint {
  x: number;
  y: number;
}

const guides: Record<string, TracePoint[]> = {
  A: [
    { x: 25, y: 82 },
    { x: 49, y: 18 },
    { x: 75, y: 82 },
    { x: 38, y: 56 },
    { x: 62, y: 56 },
  ],
  E: [
    { x: 72, y: 20 },
    { x: 28, y: 20 },
    { x: 28, y: 50 },
    { x: 64, y: 50 },
    { x: 28, y: 50 },
    { x: 28, y: 80 },
    { x: 72, y: 80 },
  ],
  I: [
    { x: 30, y: 20 },
    { x: 70, y: 20 },
    { x: 50, y: 20 },
    { x: 50, y: 80 },
    { x: 30, y: 80 },
    { x: 70, y: 80 },
  ],
  O: [
    { x: 50, y: 18 },
    { x: 72, y: 28 },
    { x: 80, y: 50 },
    { x: 72, y: 72 },
    { x: 50, y: 82 },
    { x: 28, y: 72 },
    { x: 20, y: 50 },
    { x: 28, y: 28 },
    { x: 50, y: 18 },
  ],
  U: [
    { x: 25, y: 20 },
    { x: 25, y: 58 },
    { x: 31, y: 75 },
    { x: 50, y: 82 },
    { x: 69, y: 75 },
    { x: 75, y: 58 },
    { x: 75, y: 20 },
  ],
  M: [
    { x: 20, y: 82 },
    { x: 20, y: 18 },
    { x: 50, y: 53 },
    { x: 80, y: 18 },
    { x: 80, y: 82 },
  ],
  P: [
    { x: 28, y: 82 },
    { x: 28, y: 18 },
    { x: 58, y: 18 },
    { x: 75, y: 30 },
    { x: 75, y: 44 },
    { x: 58, y: 52 },
    { x: 28, y: 52 },
  ],
  S: [
    { x: 73, y: 27 },
    { x: 57, y: 18 },
    { x: 37, y: 21 },
    { x: 25, y: 34 },
    { x: 31, y: 46 },
    { x: 66, y: 55 },
    { x: 76, y: 68 },
    { x: 62, y: 80 },
    { x: 39, y: 82 },
    { x: 25, y: 73 },
  ],
};

interface TracingBoardProps {
  letter: string;
  onComplete: () => Promise<void>;
  onNext?: () => void;
  nextLabel?: string;
  compact?: boolean;
}

export function TracingBoard({
  letter,
  onComplete,
  onNext,
  nextLabel = "Siguiente letra",
  compact = false,
}: TracingBoardProps) {
  const [strokes, setStrokes] = useState<TracePoint[][]>([]);
  const [size, setSize] = useState({ width: 1, height: 1 });
  const [panHandlers, setPanHandlers] =
    useState<PanResponderInstance["panHandlers"]>();
  const { height, width } = useWindowDimensions();
  const landscape = width > height;
  const boardSize = landscape
    ? Math.max(
        180,
        Math.min(280, Math.round(height - 155), Math.round(width * 0.35)),
      )
    : Math.max(
        220,
        Math.min(340, Math.round(width - 32), Math.round(height * 0.38)),
      );
  const [message, setMessage] = useState(
    "Empieza donde quieras y haz la letra en los trazos que necesites.",
  );
  const [checking, setChecking] = useState(false);
  const [result, setResult] = useState<
    "idle" | "incorrect" | "correct" | "error"
  >("idle");
  const strokesRef = useRef<TracePoint[][]>([]);
  const guide = guides[letter] ?? guides.A;

  useEffect(() => {
    strokesRef.current = [];
    setStrokes([]);
    setResult("idle");
    setMessage(
      "Empieza donde quieras y haz la letra en los trazos que necesites.",
    );
  }, [letter]);

  const makePoint = useCallback(
    (x: number, y: number): TracePoint => ({
      x: Math.max(0, Math.min(100, (x / size.width) * 100)),
      y: Math.max(0, Math.min(100, (y / size.height) * 100)),
    }),
    [size.height, size.width],
  );

  useEffect(() => {
    const panResponder = PanResponder.create({
      onStartShouldSetPanResponderCapture: () => true,
      onMoveShouldSetPanResponderCapture: () => true,
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: () => true,
      onPanResponderTerminationRequest: () => false,
      onPanResponderGrant: (event) => {
        const point = makePoint(
          event.nativeEvent.locationX,
          event.nativeEvent.locationY,
        );
        strokesRef.current = [...strokesRef.current, [point]];
        setStrokes(strokesRef.current);
        setResult("idle");
        setMessage("¡Muy bien! Sigue explorando.");
      },
      onPanResponderMove: (event) => {
        const point = makePoint(
          event.nativeEvent.locationX,
          event.nativeEvent.locationY,
        );
        const current = strokesRef.current;
        if (current.length === 0) {
          strokesRef.current = [[point]];
        } else {
          const lastIndex = current.length - 1;
          strokesRef.current = [
            ...current.slice(0, lastIndex),
            [...current[lastIndex], point],
          ];
        }
        setStrokes(strokesRef.current);
      },
      onPanResponderRelease: () =>
        setMessage("Puedes seguir trazando o presionar ¡Listo! para revisar."),
      onPanResponderTerminate: () =>
        setMessage("Puedes seguir trazando o presionar ¡Listo! para revisar."),
    });
    setPanHandlers(panResponder.panHandlers);
  }, [makePoint]);

  const finish = async () => {
    if (checking) return;
    const allPoints = strokesRef.current.flat();
    if (allPoints.length < 3) {
      setResult("incorrect");
      setMessage("Prueba a hacer un trazo un poquito más largo.");
      return;
    }
    if (!isTraceNearGuide(allPoints, guide)) {
      setResult("incorrect");
      setMessage(
        "Aún se sale mucho del camino punteado. Inténtalo sobre la letra.",
      );
      return;
    }
    setChecking(true);
    try {
      await onComplete();
      setResult("correct");
      setMessage(`¡Correcto! Trazaste muy bien la ${letter}.`);
    } catch (cause) {
      setResult("error");
      setMessage(
        cause instanceof Error
          ? `No se pudo guardar el progreso: ${cause.message}`
          : "No se pudo guardar el progreso. Inténtalo de nuevo.",
      );
    } finally {
      setChecking(false);
    }
  };

  const clear = () => {
    strokesRef.current = [];
    setStrokes([]);
    setResult("idle");
    setMessage(
      "Empieza donde quieras y haz la letra en los trazos que necesites.",
    );
  };

  return (
    <View
      style={[
        compact ? styles.compactContainer : styles.container,
        compact && landscape && styles.landscapeContainer,
      ]}
    >
      <View
        accessibilityLabel={`Área para explorar el trazo de la letra ${letter}`}
        accessibilityRole="image"
        onLayout={(event) => setSize(event.nativeEvent.layout)}
        style={StyleSheet.flatten([
          styles.board,
          { width: boardSize, height: boardSize, maxWidth: boardSize },
        ])}
        {...(panHandlers ?? {})}
      >
        <Svg
          pointerEvents="none"
          style={StyleSheet.absoluteFill}
          viewBox="0 0 100 100"
          preserveAspectRatio="xMidYMid meet"
        >
          <Polyline
            points={guide.map((point) => `${point.x},${point.y}`).join(" ")}
            fill="none"
            stroke={colors.cyan}
            strokeWidth={4}
            strokeDasharray="2 2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          {strokes.map((stroke, strokeIndex) =>
            stroke.length > 1 ? (
              <Path
                key={`stroke-${strokeIndex}`}
                d={`M ${stroke.map((point) => `${point.x},${point.y}`).join(" ")}`}
                fill="none"
                stroke={colors.pink}
                strokeWidth={5}
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            ) : null,
          )}
        </Svg>
        <Text
          pointerEvents="none"
          style={[
            compact ? styles.compactLetter : styles.letter,
            { fontSize: Math.round(boardSize * 0.68) },
          ]}
          accessible={false}
        >
          {letter}
        </Text>
        <View
          pointerEvents="none"
          style={[
            styles.startDot,
            { left: `${guide[0].x}%`, top: `${guide[0].y}%` },
          ]}
        />
      </View>
      <View
        style={[
          styles.feedbackPanel,
          compact && landscape && styles.landscapePanel,
        ]}
      >
        <Text
          accessibilityLiveRegion="polite"
          style={[
            compact ? styles.compactMessage : styles.message,
            result === "correct" && styles.successMessage,
            result === "incorrect" && styles.tryAgainMessage,
            result === "error" && styles.errorMessage,
          ]}
        >
          {message}
        </Text>
        {compact && landscape ? (
          <Text style={styles.landscapeHint}>Sigue el camino punteado.</Text>
        ) : null}
        {!compact ? (
          <Text style={styles.directionHint}>
            Empieza en el punto rosa y sigue el camino punteado.
          </Text>
        ) : null}
        <View style={styles.controls}>
          <ActionButton
            label="Borrar trazo"
            variant="secondary"
            onPress={clear}
          />
          {result === "correct" && onNext ? (
            <ActionButton label={nextLabel} onPress={onNext} />
          ) : (
            <ActionButton
              label={checking ? "Revisando..." : "¡Listo!"}
              disabled={checking}
              onPress={() => void finish()}
            />
          )}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { width: "100%", alignItems: "center", gap: 14 },
  compactContainer: { width: "100%", alignItems: "center", gap: 8 },
  landscapeContainer: {
    flexDirection: "row",
    alignSelf: "center",
    maxWidth: 760,
    gap: 20,
  },
  feedbackPanel: { alignItems: "center", gap: 10 },
  landscapePanel: { flex: 1, alignItems: "stretch", gap: 10 },
  board: {
    borderRadius: 24,
    borderWidth: 2,
    borderColor: colors.cyan,
    backgroundColor: colors.surfaceElevated,
    overflow: "hidden",
    justifyContent: "center",
    alignItems: "center",
  },
  letter: { color: `${colors.navy}22`, fontSize: 190, fontWeight: "900" },
  compactLetter: {
    color: `${colors.navy}22`,
    fontSize: 110,
    fontWeight: "900",
  },
  startDot: {
    position: "absolute",
    width: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: colors.accent,
    transform: [{ translateX: -9 }, { translateY: -9 }],
  },
  message: {
    color: colors.textPrimary,
    textAlign: "center",
    fontSize: 16,
    fontWeight: "600",
  },
  compactMessage: {
    color: colors.textPrimary,
    textAlign: "center",
    fontSize: 13,
    fontWeight: "600",
  },
  successMessage: { color: colors.success },
  tryAgainMessage: { color: colors.accent },
  errorMessage: { color: colors.error },
  landscapeHint: {
    color: colors.textSecondary,
    textAlign: "center",
    fontSize: 12,
  },
  directionHint: {
    color: colors.textSecondary,
    textAlign: "center",
    fontSize: 14,
  },
  controls: {
    flexDirection: "row",
    justifyContent: "center",
    flexWrap: "wrap",
    gap: 8,
  },
});
