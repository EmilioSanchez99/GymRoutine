import assert from "node:assert/strict";
import test from "node:test";
import { readFile } from "node:fs/promises";
import { randomUUID } from "node:crypto";
import { localStack, localClient } from "./local-stack.mjs";

test("F4: recibos, conflicto de edición, borrado y aislamiento RLS", async () => {
  const stack = localStack(),
    client = () =>
      localClient(stack.API_URL, stack.PUBLISHABLE_KEY || stack.ANON_KEY);
  const accounts = JSON.parse(
    await readFile(process.env.GYMROUTINE_QA_ACCOUNTS, "utf8"),
  );
  const a = client(),
    b = client();
  const login = await a.auth.signInWithPassword(accounts[0]);
  assert.ifError(login.error);
  assert.ifError((await b.auth.signInWithPassword(accounts[1])).error);
  const owner = login.data.user.id;
  const record = {
    owner,
    id: randomUUID(),
    updated: new Date().toISOString(),
    version: 1,
    deleted: false,
    data: { kind: "body", date: "2026-11-30", kg: 70, cm: 175, fat: null },
  };
  const push = (c, r, operation = randomUUID()) =>
    c.rpc("write_training", { operation, record: r });
  const op = randomUUID();
  const first = await push(a, record, op);
  assert.ifError(first.error);
  assert.equal((await push(a, record, op)).data, first.data);
  assert.equal((await push(a, record)).error?.code, "40001");
  assert.ok(
    (await push(a, { ...record, version: 2, data: { ...record.data, kg: -1 } }))
      .error,
  );
  assert.ifError(
    (await push(a, { ...record, version: 2, deleted: true })).error,
  );
  assert.equal((await push(a, { ...record, version: 3 })).error?.code, "40001");
  assert.equal((await push(b, record)).error?.code, "42501");
  assert.deepEqual(
    (await b.from("training_changes").select("*").eq("owner", owner)).data,
    [],
  );
  assert.ok((await b.from("training_changes").insert({ owner })).error);
  assert.ok((await client().from("training_changes").select("*")).error);
});
