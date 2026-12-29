import { describe, it, expect } from "vitest";
import { validate, bmi, type TrainingData } from "./training-data";
const climb: Extract<TrainingData, { kind: "climb" }> = {
  kind: "climb",
  date: "2028-02-29",
  time: "23:59",
  mode: "Otra",
  intensity: "Suave",
  minutes: 1,
  rpe: null,
  fatigue: 0,
  zones: [],
  notes: "",
};
describe("Registro personal", () => {
  it("admite ausencia de RPE y diferencia fatiga cero de ausencia", () => {
    expect(() => validate(climb)).not.toThrow();
    expect(() => validate({ ...climb, rpe: 0 })).toThrow();
  });
  it.each([
    { minutes: 0 },
    { minutes: 1441 },
    { minutes: 1.1 },
    { date: "2026-02-29" },
    { time: "24:00" },
    { rpe: 11 },
    { fatigue: -1 },
    { zones: ["Inválida"] },
  ])("rechaza valores fuera de rango %o", (patch) =>
    expect(() => validate({ ...climb, ...patch })).toThrow(),
  );
  it("usa la altura de cada medición y admite grasa cero", () => {
    expect(bmi(80, 200)).toBe(20);
    expect(bmi(80, 160)).toBeCloseTo(31.25);
    const body = {
      kind: "body" as const,
      date: climb.date,
      kg: 80,
      cm: 160,
      fat: 0,
    };
    expect(() => validate(body)).not.toThrow();
    for (const patch of [{ kg: NaN }, { cm: 0 }, { fat: 101 }])
      expect(() => validate({ ...body, ...patch })).toThrow();
  });
  it("requere una sensación comunicada y admite solo notas", () => {
    const r = {
      kind: "recovery" as const,
      date: climb.date,
      fatigue: null,
      recovery: null,
      zones: [],
      notes: "",
    };
    expect(() => validate(r)).toThrow();
    expect(() => validate({ ...r, notes: "Más energía" })).not.toThrow();
  });
});

it('respeta los límites de sensaciones y mediciones sin sustituir ausencias',()=>{
  const entry = {kind:'recovery' as const,date:'2026-12-23',zones:['Pecho'],notes:'a'.repeat(2000),fatigue:0,recovery:10};
  expect(()=>validate(entry)).not.toThrow();
  for(const patch of [{date:'2026-02-29'},{notes:entry.notes+'a'},{zones:['desconocida']},{recovery:11},{fatigue:0.1}])
    expect(()=>validate({...entry,...patch})).toThrow();
  const body={kind:'body' as const,date:entry.date,kg:72.25,cm:170,fat:100};
  expect(()=>validate(body)).not.toThrow();
  expect(()=>validate({...body,fat:null})).not.toThrow();
  expect(()=>validate({...body,fat:-1})).toThrow();
});
