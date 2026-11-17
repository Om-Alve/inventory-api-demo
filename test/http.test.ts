import assert from "node:assert/strict";
import { once } from "node:events";
import type { Server } from "node:http";
import type { AddressInfo } from "node:net";
import { after, before, describe, it } from "node:test";
import { createApp } from "../src/app.ts";

let server: Server;
let baseUrl = "";

before(async () => {
  server = createApp().listen(0);
  await once(server, "listening");
  baseUrl = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
});

after(() => {
  server.close();
});

async function request(method: string, path: string, body?: unknown) {
  const response = await fetch(`${baseUrl}${path}`, {
    method,
    headers: body === undefined ? {} : { "content-type": "application/json" },
    body: body === undefined ? undefined : typeof body === "string" ? body : JSON.stringify(body),
  });
  return { status: response.status, body: await response.json() };
}

describe("http", () => {
  it("reports health and version", async () => {
    assert.deepEqual(await request("GET", "/healthz"), {
      status: 200,
      body: { status: "ok", version: "1.7.4" },
    });
  });

  it("reserves a unit and releases it", async () => {
    const reserved = await request("POST", "/reservations", { sku: "TEA-12" });
    assert.equal(reserved.status, 201);
    assert.deepEqual(reserved.body.holds, ["TEA-12#40"]);
    assert.deepEqual((await request("GET", "/stock/TEA-12")).body, {
      sku: "TEA-12",
      available: 39,
      reserved: 1,
    });
    const released = await request("DELETE", `/reservations/${reserved.body.id}`);
    assert.equal(released.status, 200);
    assert.equal((await request("GET", "/stock/TEA-12")).body.available, 40);
  });

  it("answers 404 for a SKU or a reservation it does not know", async () => {
    assert.equal((await request("GET", "/stock/NOPE-00")).status, 404);
    assert.equal((await request("POST", "/reservations", { sku: "NOPE-00" })).status, 404);
    assert.equal((await request("DELETE", "/reservations/none")).status, 404);
  });

  it("answers 409 when the shelf is empty", async () => {
    assert.deepEqual(await request("POST", "/reservations", { sku: "TIN-07" }), {
      status: 409,
      body: { error: "TIN-07: 1 requested, 0 available" },
    });
  });

  it("answers 400 for a body it cannot use", async () => {
    assert.equal((await request("POST", "/reservations", { sku: "" })).status, 400);
    assert.equal((await request("POST", "/reservations", "{not json")).status, 400);
  });
});
