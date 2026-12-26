export interface TracePoint {
  x: number;
  y: number;
}

function distanceToSegment(
  point: TracePoint,
  start: TracePoint,
  end: TracePoint,
): number {
  const deltaX = end.x - start.x;
  const deltaY = end.y - start.y;
  const lengthSquared = deltaX * deltaX + deltaY * deltaY;
  if (lengthSquared === 0) {
    return Math.hypot(point.x - start.x, point.y - start.y);
  }

  const projection = Math.max(
    0,
    Math.min(
      1,
      ((point.x - start.x) * deltaX + (point.y - start.y) * deltaY) /
        lengthSquared,
    ),
  );
  const nearest = {
    x: start.x + projection * deltaX,
    y: start.y + projection * deltaY,
  };
  return Math.hypot(point.x - nearest.x, point.y - nearest.y);
}

export function isTraceNearGuide(
  trace: TracePoint[],
  guide: TracePoint[],
  tolerance = 12,
): boolean {
  if (trace.length < 3 || guide.length < 2) {
    return false;
  }

  const nearPoints = trace.filter((point) =>
    guide
      .slice(1)
      .some(
        (end, index) =>
          distanceToSegment(point, guide[index], end) <= tolerance,
      ),
  ).length;
  const coveredGuidePoints = guide.filter((guidePoint) =>
    trace.some(
      (tracePoint) =>
        Math.hypot(tracePoint.x - guidePoint.x, tracePoint.y - guidePoint.y) <=
        tolerance * 1.15,
    ),
  ).length;

  return (
    nearPoints >= Math.max(3, Math.ceil(trace.length * 0.7)) &&
    coveredGuidePoints >= Math.max(2, Math.ceil(guide.length * 0.75))
  );
}
