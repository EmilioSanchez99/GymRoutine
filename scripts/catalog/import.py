"""Reconstruye la migración del catálogo desde la raíz del repositorio (Python 3)."""
import hashlib
import argparse
import json
import uuid
from pathlib import Path
from urllib.request import urlopen

REVISION = "f00c92c7dcf1216a928a52c3706c7ce8e2f71ed5"
DIGEST = "5bb747e3fc658f095a60dcbf6d53c96627acdcc6ffb6fffde86f7e26995d40bf"
URL = f"https://raw.githubusercontent.com/yuhonas/free-exercise-db/{REVISION}/dist/exercises.json"
OUTPUT = Path("supabase/migrations/20261202000100_exercise_catalog.sql")
SNAPSHOT = Path(__file__).with_name("source.json")
MUSCLES = dict(zip(
    "abdominals|abductors|adductors|biceps|calves|chest|forearms|glutes|hamstrings|lats|lower back|middle back|neck|quadriceps|shoulders|traps|triceps".split("|"),
    "abdominales|abductores|aductores|bíceps|gemelos|pectorales|antebrazos|glúteos|isquiotibiales|dorsales|erectores espinales|espalda media|cuello|cuádriceps|deltoides|trapecios|tríceps".split("|"), strict=True))
EQUIPMENT = {"body only": ("Peso corporal", "bodyweight"), "barbell": ("Barra", "bar"),
             "e-z curl bar": ("Barra Z", "bar"), "machine": ("Máquina", "machine"),
             "cable": ("Polea", "machine"), "dumbbell": ("Mancuerna", "per_dumbbell")}
SPECIAL = {"Goblet_Squat": ("Mancuerna", "per_dumbbell"), "Trap_Bar_Deadlift": ("Barra hexagonal", "bar"),
           "Preacher_Curl": ("Barra Z", "bar"), "Ab_Roller": ("Rueda abdominal", "bodyweight"),
           "Hyperextensions_Back_Extensions": ("Banco lumbar", "bodyweight"),
           "Dips_-_Chest_Version": ("Paralelas", "bodyweight"), "Inverted_Row": ("Barra fija", "bodyweight"),
           "Scapular_Pull-Up": ("Barra fija", "bodyweight")}
UNILATERAL = set("""One-Arm_Dumbbell_Row Seated_One-arm_Cable_Pulley_Rows Concentration_Curls
One_Arm_Dumbbell_Preacher_Curl Cable_One_Arm_Tricep_Extension Tricep_Dumbbell_Kickback
Barbell_Walking_Lunge Dumbbell_Lunges Dumbbell_Rear_Lunge Dumbbell_Step_Ups Single_Leg_Glute_Bridge
One-Legged_Cable_Kickback Cable_Hip_Adduction Standing_Leg_Curl Dumbbell_Side_Bend
Dumbbell_Lying_Pronation Dumbbell_Lying_Supination Single-Leg_Leg_Extension Front_Cable_Raise""".split())


def quote(value):
    return "'" + value.replace("'", "''") + "'"


def extract(raw, selection):
    if hashlib.sha256(raw).hexdigest() != DIGEST:
        raise ValueError("El JSON no coincide con la revisión aprobada")
    keys = {line.split("|")[0] for line in selection.splitlines() if not line.startswith("#")}
    fields = ("id", "name", "category", "equipment", "mechanic", "level", "primaryMuscles", "secondaryMuscles")
    return [{field: row[field] for field in fields} for row in json.loads(raw) if row["id"] in keys]


def build(source_rows, selection):
    source = {row["id"]: row for row in source_rows}
    rows, names, ids = [], set(), set()
    for line in selection.splitlines()[1:]:
        if line.startswith("# "):
            group, pattern, error = line[2:].split("|")
            continue
        key, name, technique = line.split("|")
        entry = source[key]
        if key in ids or name.casefold() in names or entry["category"] not in {"strength", "powerlifting"}:
            raise ValueError(f"Duplicado o categoría no admitida: {key}")
        ids.add(key)
        names.add(name.casefold())
        equipment, load = SPECIAL[key] if key in SPECIAL else EQUIPMENT[entry["equipment"]]
        if key.startswith("Smith_Machine"):
            equipment = "Multipower"
        primary = [MUSCLES[m] for m in entry["primaryMuscles"]]
        if key == "Cable_Hip_Adduction":
            primary = ["aductores"]
        secondary = [MUSCLES[m] for m in entry["secondaryMuscles"]]
        metadata = dict(source_id=key, english_name=entry["name"], muscle_group=group,
                        primary_muscles=primary, secondary_muscles=secondary, equipment=equipment,
                        difficulty=entry["level"], mechanic="isolation" if key == "Incline_Dumbbell_Flyes" else entry["mechanic"], pattern=pattern,
                        unilateral=key in UNILATERAL, measure="seconds" if key == "Plank" else "reps")
        stable_id = uuid.uuid5(uuid.NAMESPACE_URL, "https://github.com/yuhonas/free-exercise-db/exercises/" + key)
        values = [str(stable_id), name, ", ".join(primary + secondary).capitalize() + ".",
                  technique, error, load, json.dumps(metadata, ensure_ascii=False)]
        rows.append("  (" + ", ".join(map(quote, values)) + ")")
    return """-- Generado con scripts/catalog/import.py. Revisión %s.
alter table public.exercises
  alter column source_page drop not null,
  alter column source_position drop not null,
  add column catalog_details jsonb;
create unique index exercise_external_id on public.exercises ((catalog_details->>'source_id'));
alter table public.exercises add constraint exercise_provenance check (
  (source_page is not null and source_position is not null) or
  (source_page is null and source_position is null and catalog_details is not null
   and catalog_details ?& array['source_id','measure','muscle_group','english_name']
   and catalog_details->>'measure' in ('reps','seconds')
   and weight_convention in ('bodyweight','per_dumbbell','bar','machine')));
insert into public.exercises(id,name,muscles,technique,common_errors,weight_convention,catalog_details) values
%s;
""" % (REVISION, ",\n".join(rows))


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    origin = parser.add_mutually_exclusive_group()
    origin.add_argument("--source", type=Path, help="JSON completo de la revisión fijada")
    origin.add_argument("--fetch", action="store_true", help="Descargar la revisión fijada")
    parser.add_argument("--check", action="store_true", help="Comprobar el resultado sin escribir")
    args = parser.parse_args()
    selection = Path(__file__).with_name("selection.txt").read_text(encoding="utf-8")
    if args.source or args.fetch:
        raw = args.source.read_bytes() if args.source else urlopen(URL, timeout=30).read()
        rows = extract(raw, selection)
        if args.check:
            if rows != json.loads(SNAPSHOT.read_text(encoding="utf-8")):
                raise ValueError("La copia local difiere del origen")
        else:
            SNAPSHOT.write_text("[\n" + ",\n".join("  " + json.dumps(row) for row in rows) + "\n]\n",
                                encoding="utf-8", newline="\n")
    else:
        rows = json.loads(SNAPSHOT.read_text(encoding="utf-8"))
    sql = build(rows, selection)
    for line in Path(__file__).with_name("guide.txt").read_text(encoding="utf-8").splitlines()[1:]:
        suffix, group, english, aliases = line.split("|")
        details = dict(muscle_group=group, english_name=english, aliases=aliases.split(", "))
        sql += ("update public.exercises set catalog_details = " + quote(json.dumps(details, ensure_ascii=False))
                + " where id = " + quote("00000000-0000-4000-8000-000000000" + suffix) + ";\n")
    if args.check:
        if sql != OUTPUT.read_text(encoding="utf-8"):
            raise ValueError("La migración difiere de la selección")
    else:
        OUTPUT.write_text(sql, encoding="utf-8", newline="\n")
