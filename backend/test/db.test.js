const test = require("node:test");
const assert = require("node:assert/strict");
const { mock } = require("node:test");
const mongoose = require("mongoose");
const connectToMongo = require("../config/db.js");

test("shares one MongoDB connection attempt across concurrent requests", async (t) => {
  const previousUrl = process.env.MONGOURL;
  const previousState = globalThis.__digitalHrMongoConnection;
  delete globalThis.__digitalHrMongoConnection;
  process.env.MONGOURL = "mongodb://example.test/digitalhr";

  const expectedConnection = { readyState: 1 };
  const connect = mock.method(mongoose, "connect", async () => ({ connection: expectedConnection }));
  t.after(() => {
    connect.mock.restore();
    if (previousUrl === undefined) delete process.env.MONGOURL;
    else process.env.MONGOURL = previousUrl;
    if (previousState === undefined) delete globalThis.__digitalHrMongoConnection;
    else globalThis.__digitalHrMongoConnection = previousState;
  });

  const [first, second] = await Promise.all([connectToMongo(), connectToMongo()]);
  assert.equal(connect.mock.callCount(), 1);
  assert.equal(first, expectedConnection);
  assert.equal(second, expectedConnection);
});

test("reports missing MongoDB configuration without exiting the process", async () => {
  const previousUrl = process.env.MONGOURL;
  const previousState = globalThis.__digitalHrMongoConnection;
  delete process.env.MONGOURL;
  delete globalThis.__digitalHrMongoConnection;
  try {
    await assert.rejects(connectToMongo(), { name: "MongoConfigurationError" });
  } finally {
    if (previousUrl === undefined) delete process.env.MONGOURL;
    else process.env.MONGOURL = previousUrl;
    if (previousState === undefined) delete globalThis.__digitalHrMongoConnection;
    else globalThis.__digitalHrMongoConnection = previousState;
  }
});
