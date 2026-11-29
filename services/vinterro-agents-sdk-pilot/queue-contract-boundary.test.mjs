import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const adapter = await readFile(new URL("./authorized-adapter.mjs", import.meta.url), "utf8");
const receiptSql = await readFile(new URL("../../supabase/vinterro-agent-execution-receipt-gate-20261009.sql", import.meta.url), "utf8");
const signedReceiptSql = await readFile(new URL("../../supabase/vinterro-agent-execution-receipt-signature-v2-20261129.sql", import.meta.url), "utf8");
const outreachClaimSql = await readFile(new URL("../../supabase/outreach-first-touch-prepare-transaction-lock.sql", import.meta.url), "utf8");

test("executor uses injected queue port operations, not guessed Supabase worker RPCs", () => {
  for (const operation of ["heartbeat", "claim", "submitReceipt"]) {
    assert.ok(adapter.includes(`queueCall("${operation}"`), `missing queue port operation: ${operation}`);
  }
  for (const guessed of [
    "vinterro_agent_worker_heartbeat",
    "vinterro_agent_claim_authorized_run",
    "vinterro_agent_submit_provider_result",
    "vinterro_prepare_first_touch",
  ]) assert.equal(adapter.includes(guessed), false, `must not hardcode ${guessed}`);
});

test("only the checked-in receipt lookup is treated as a verified agent Supabase contract", () => {
  assert.match(receiptSql, /create or replace function public\.vinterro_has_agent_execution_receipt/i);
  assert.match(signedReceiptSql, /create or replace function public\.vinterro_has_agent_execution_receipt/i);
  assert.match(outreachClaimSql, /create or replace function public\.vinterro_prepare_first_touch/i);
  assert.doesNotMatch(`${receiptSql}\n${signedReceiptSql}`, /create\s+(?:or replace\s+)?function\s+public\.vinterro_agent_.*(?:heartbeat|claim|fail)/i);
  assert.doesNotMatch(`${receiptSql}\n${signedReceiptSql}`, /create\s+(?:or replace\s+)?function\s+public\..*(?:worker_heartbeat|claim_authorized_run|fail_agent_run)/i);
});

test("receipt dispatch sends proof metadata but never provider output text", () => {
  const start = adapter.indexOf('queueCall("submitReceipt"');
  assert.notEqual(start, -1);
  const section = adapter.slice(start, adapter.indexOf("\n  });", start));
  assert.match(section, /evidence:\s*p\.evidence/);
  assert.match(section, /signature:\s*p\.signature/);
  assert.doesNotMatch(section, /text:\s*p\.text/);
});
