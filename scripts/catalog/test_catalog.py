import importlib
import json
import unittest
from pathlib import Path

catalog = importlib.import_module("import")
selection = Path(__file__).with_name("selection.txt").read_text(encoding="utf-8")
rows = json.loads(catalog.SNAPSHOT.read_text(encoding="utf-8"))


class ImportTests(unittest.TestCase):
    def test_stable_ids_and_order(self):
        self.assertEqual(len(rows), 108)
        self.assertEqual(catalog.build(rows, selection), catalog.build(reversed(rows), selection))

    def test_duplicate_source_or_spanish_name(self):
        first, second = selection.splitlines()[2:4]
        for duplicate in (first, second.split("|")[0] + "|" + first.split("|", 1)[1]):
            with self.subTest(duplicate=duplicate), self.assertRaisesRegex(ValueError, "Duplicado"):
                reduced = "\n".join(selection.splitlines()[:3] + [duplicate])
                catalog.build(rows, reduced)

    def test_unknown_revision(self):
        with self.assertRaisesRegex(ValueError, "revisión"):
            catalog.extract(b"[]", selection)
