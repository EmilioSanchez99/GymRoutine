#!/usr/bin/env python3
"""Materializa exclusivamente las referencias WebP protegidas de FORM Atelier."""
from pathlib import Path
import hashlib, zipfile
root = Path(__file__).resolve().parents[2]
protected = root / "docs/redesign-2.0"
manifest = {}
for line in (protected / "MANIFEST.sha256").read_text(encoding="utf-8-sig").splitlines():
    digest, filename = line.split("  ", 1)
    manifest[filename] = digest
archive = root / "docs/recovery/design-references.zip"
with zipfile.ZipFile(archive) as z:
    for entry in z.infolist():
        prefix = "docs/redesign-2.0/"
        assert entry.filename.startswith(prefix) and entry.filename.endswith(".webp"), entry.filename
        rel = entry.filename[len(prefix):]
        assert rel in manifest and ".." not in Path(rel).parts, rel
        data = z.read(entry)
        assert hashlib.sha256(data).hexdigest() == manifest[rel], rel
        target = protected / rel
        if target.exists():
            assert target.read_bytes() == data, f"Contenido distinto: {rel}"
        else:
            target.parent.mkdir(parents=True, exist_ok=True)
            target.write_bytes(data)
errors = [name for name, digest in manifest.items()
          if not (protected / name).is_file()
          or hashlib.sha256((protected / name).read_bytes()).hexdigest() != digest]
if errors:
    raise SystemExit("Referencias ausentes o alteradas: " + ", ".join(errors))
print(f"Referencias protegidas verificadas: {len(manifest)}/{len(manifest)}")
