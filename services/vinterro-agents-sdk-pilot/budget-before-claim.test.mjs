import test from "node:test";
import assert from "node:assert/strict";
import { executeBudgeted } from "./authorized-adapter.mjs";

const runId = "a1234567-1234-4123-8123-123456789abc";
const workerId = "budget-order-test";
const proof = {
  provider: "openai-api",
  model: "test-model",
  requestId: "test-response",
  inputTokens: 5,
  outputTokens: 3,
  text: "synthetic",
};
const validReceipt = {
  ok: true,
  run_id: runId,
  status: "under_review",
  independent_supervision_required: true,
};

function baseOptions(overrides = {}) {
  return {
    runId,
    workerId,
    releaseApproved: true,
    maxInputTokens: 5,
    maxOutputTokens: 3,
    reserve: async grant => ({ ...grant, approved: true }),
    rpc: async name => {
      if (name === "vinterro_agent_claim_authorized_run") return runId;
      if (name === "vinterro_agent_submit_provider_result") return validReceipt;
      return null;
    },
    provider: async () => proof,
    ...overrides,
  };
}

test("budget reservation completes before heartbeat, claim, provider or receipt", async () => {
  const order = [];
  const options = baseOptions({
    reserve: async grant => {
      order.push("reserve");
      assert.deepEqual(grant, {
        runId, workerId, maxInputTokens: 5, maxOutputTokens: 3,
      });
      return { ...grant, approved: true };
    },
    rpc: async name => {
      order.push(name);
      if (name === "vinterro_agent_claim_authorized_run") return runId;
      if (name === "vinterro_agent_submit_provider_result") return validReceipt;
      return null;
    },
    provider: async limits => {
      order.push("provider");
      assert.deepEqual(limits, {
        runId, workerId, maxInputTokens: 5, maxOutputTokens: 3,
      });
      return proof;
    },
  });

  const result = await executeBudgeted(options);
  assert.equal(result.status, "under_review");
  assert.deepEqual(order, [
    "reserve",
    "vinterro_agent_worker_heartbeat",
    "vinterro_agent_claim_authorized_run",
    "provider",
    "vinterro_agent_submit_provider_result",
  ]);
});

test("budget denial performs no heartbeat, claim, provider call or receipt write", async () => {
  const calls = [];
  await assert.rejects(executeBudgeted(baseOptions({
    reserve: async grant => {
      calls.push("reserve");
      return { ...grant, approved: false };
    },
    rpc: async name => {
      calls.push(name);
      return runId;
    },
    provider: async () => {
      calls.push("provider");
      return proof;
    },
  })), /budget_denied/);

  assert.deepEqual(calls, ["reserve"]);
});

test("closed release gate and invalid execution config fail before reservation", async () => {
  let reservations = 0;
  const reserve = async grant => {
    reservations++;
    return { ...grant, approved: true };
  };

  await assert.rejects(executeBudgeted(baseOptions({
    releaseApproved: false,
    reserve,
  })), /release_gate_closed/);
  await assert.rejects(executeBudgeted(baseOptions({
    runId: "not-a-uuid",
    reserve,
  })), /invalid_config/);
  assert.equal(reservations, 0);
});

test("nonclaimable run keeps its reservation and never invokes the provider", async () => {
  const calls = [];
  await assert.rejects(async () => {
    const result = await executeBudgeted(baseOptions({
      reserve: async grant => {
        calls.push("reserve");
        return { ...grant, approved: true };
      },
      rpc: async name => {
        calls.push(name);
        return null;
      },
      provider: async () => {
        calls.push("provider");
        return proof;
      },
    }));
    assert.equal(result.status, "not_claimable");
  }, /never/);
  assert.deepEqual(calls, [
    "reserve",
    "vinterro_agent_worker_heartbeat",
    "vinterro_agent_claim_authorized_run",
  ]);
});
