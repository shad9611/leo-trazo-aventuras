import { isTraceNearGuide } from "../src/modules/tracing/domain/trace-geometry";

describe("proximidad al recorrido guiado", () => {
  const guide = [
    { x: 10, y: 10 },
    { x: 50, y: 10 },
    { x: 90, y: 10 },
  ];

  it("acepta un trazo exploratorio cercano al camino", () => {
    expect(
      isTraceNearGuide(
        [
          { x: 12, y: 15 },
          { x: 35, y: 14 },
          { x: 55, y: 12 },
          { x: 82, y: 15 },
        ],
        guide,
      ),
    ).toBe(true);
  });

  it("acepta recorrer todos los segmentos de una letra", () => {
    const aGuide = [
      { x: 25, y: 82 },
      { x: 49, y: 18 },
      { x: 75, y: 82 },
      { x: 38, y: 56 },
      { x: 62, y: 56 },
    ];

    expect(isTraceNearGuide(aGuide, aGuide)).toBe(true);
  });

  it("no marca como cercano un trazo fuera del camino o demasiado corto", () => {
    expect(
      isTraceNearGuide(
        [
          { x: 10, y: 70 },
          { x: 30, y: 75 },
          { x: 50, y: 80 },
          { x: 70, y: 75 },
        ],
        guide,
      ),
    ).toBe(false);
    expect(
      isTraceNearGuide(
        [
          { x: 10, y: 10 },
          { x: 20, y: 10 },
        ],
        guide,
      ),
    ).toBe(false);
  });

  it("no acepta un trazo que solo cubre una parte pequeña del recorrido", () => {
    expect(
      isTraceNearGuide(
        [
          { x: 10, y: 10 },
          { x: 20, y: 10 },
          { x: 30, y: 10 },
          { x: 40, y: 10 },
        ],
        guide,
      ),
    ).toBe(false);
  });

  it("rechaza un garabato en zigzag que cruza la letra por accidente", () => {
    const aGuide = [
      { x: 25, y: 82 },
      { x: 49, y: 18 },
      { x: 75, y: 82 },
      { x: 38, y: 56 },
      { x: 62, y: 56 },
    ];
    const scribble = [
      { x: 10, y: 90 },
      { x: 12, y: 10 },
      { x: 45, y: 5 },
      { x: 15, y: 45 },
      { x: 90, y: 20 },
      { x: 25, y: 80 },
      { x: 95, y: 55 },
      { x: 35, y: 65 },
      { x: 85, y: 85 },
      { x: 50, y: 98 },
      { x: 92, y: 95 },
    ];

    expect(isTraceNearGuide(scribble, aGuide)).toBe(false);
  });
});
