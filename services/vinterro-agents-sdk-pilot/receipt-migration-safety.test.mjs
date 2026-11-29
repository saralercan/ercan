import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const migration = (await readFile(
  new URL("../../supabase/vinterro-agent-execution-receipt-signature-v2-20261129.sql", import.meta.url),
  "utf8",
)).replace(/--.*$/gm, "").replace(/\/\*[\s\S]*?\*\//g, "");

const baseReceiptSql = (await readFile(
  new URL("../../supabase/vinterro-agent-execution-receipt-gate-20261009.sql", import.meta.url),
  "utf8",
)).replace(/--.*$/gm, "").replace(/\/\*[\s\S]*?\*\//g, "");

test("V2 receipt migration is transactional and contains no data or queue mutation", () => {
  assert.match(migration, /^\s*begin\s*;/i);
  assert.match(migration, /commit;\s*$/i);
  assert.match(migration, /alter\s+table\s+vinterro_internal\.agent_execution_receipts/i);
  assert.match(migration, /add\s+column\s+if\s+not\s+exists\s+signature_version/i);
  assert.match(migration, /add\s+column\s+if\s+not\s+exists\s+output_sha256/i);
  assert.match(migration, /add\s+column\s+if\s+not\s+exists\s+evidence_signature/i);
  assert.doesNotMatch(
    migration,
    /\b(insert\s+into|update\s+[\w.]+|delete\s+from|truncate\s+table|drop\s+(?:table|function|trigger)|create\s+trigger)\b/i,
  );
  assert.doesNotMatch(migration, /\b(?:update|delete)\s+public\.ercan_os_runs\b/i);
  assert.doesNotMatch(migration, /\bgrant\s+(?:all|select|insert|update|delete)\s+on\s+table\b/i);
});

test("V2 receipt lookup remains invoker-scoped and service-role-only", () => {
  const functionSql = migration.match(
    /create\s+or\s+replace\s+function\s+public\.vinterro_has_agent_execution_receipt[\s\S]*?\$function\$;/i,
  )?.[0];
  assert.ok(functionSql, "receipt lookup function must be present");
  assert.match(functionSql, /returns\s+boolean/i);
  assert.match(functionSql, /language\s+sql/i);
  assert.match(functionSql, /stable/i);
  assert.match(functionSql, /security\s+invoker/i);
  assert.match(functionSql, /set\s+search_path\s+to\s+'pg_catalog','public','vinterro_internal'/i);
  assert.match(
    migration,
    /revoke\s+execute\s+on\s+function\s+public\.vinterro_has_agent_execution_receipt\(uuid\)\s+from\s+public,\s*anon,\s*authenticated/i,
  );
  assert.match(
    migration,
    /grant\s+execute\s+on\s+function\s+public\.vinterro_has_agent_execution_receipt\(uuid\)\s+to\s+service_role/i,
  );
  assert.doesNotMatch(migration, /grant\s+execute\s+on\s+function[^;]+\bto\s+(?:public|anon|authenticated)\b/i);
});

test("base receipt contract stays immutable and service-role scoped", () => {
  assert.match(
    baseReceiptSql,
    /run_id\s+uuid\s+primary\s+key\s+references\s+public\.ercan_os_runs\(id\)\s+on\s+delete\s+restrict/i,
  );
  assert.match(
    baseReceiptSql,
    /alter\s+table\s+vinterro_internal\.agent_execution_receipts\s+enable\s+row\s+level\s+security/i,
  );
  assert.match(
    baseReceiptSql,
    /revoke\s+all\s+on\s+table\s+vinterro_internal\.agent_execution_receipts\s+from\s+public,\s*anon,\s*authenticated/i,
  );
  assert.match(
    baseReceiptSql,
    /grant\s+select,\s*insert\s+on\s+table\s+vinterro_internal\.agent_execution_receipts\s+to\s+service_role/i,
  );
  assert.doesNotMatch(
    baseReceiptSql,
    /grant\s+(?:update|delete|all)\s+on\s+table\s+vinterro_internal\.agent_execution_receipts/i,
  );
});


test("V2 immutable receipt read returns signed metadata only to service_role", () => {
  const functionSql = migration.match(
    /create\\s+or\\s+replace\\s+function\\s+public\\.vinterro_agent_read_immutable_receipt[\\s\\S]*?\\$function\\$;/i,
  )?.[0];
  assert.ok(functionSql, "V2 read function must be present");
  assert.match(functionSql, /returns\\s+jsonb/i);
  assert.match(functionSql, /security\\s+definer/i);
  assert.match(functionSql, /auth\\.jwt\\(\\)\\s*->>\\s*'role'/i);
  assert.match(functionSql, /'signature_version'/i);
  assert.match(functionSql, /'output_sha256'/i);
  assert.match(functionSql, /'evidence_signature'/i);
  assert.doesNotMatch(functionSql, /'text'|output_text/i);
  assert.match(
    migration,
    /revoke\\s+all\\s+on\\s+function\\s+public\\.vinterro_agent_read_immutable_receipt\\(uuid\\)\\s+from\\s+public,\\s*anon,\\s*authenticated/i,
  );
  assert.match(
    migration,
    /grant\\s+execute\\s+on\\s+function\\s+public\\.vinterro_agent_read_immutable_receipt\\(uuid\\)\\s+to\\s+service_role/i,
  );
});
