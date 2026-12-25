const test = require("node:test");
const assert = require("node:assert/strict");

process.env.VERCEL = "1";
const axios = require("axios");
const bcrypt = require("bcryptjs");
const Admin = require("../models/Admin");
const { sendOtp, validateOtp } = require("../controllers/settings");

const originalPost = axios.post;
const originalGet = axios.get;
const originalCustomerId = process.env.MsgCustomerId;
const originalAuthToken = process.env.AuthTokenMSG;

const mockResponse = () => ({
  statusCode: null,
  body: null,
  status(code) {
    this.statusCode = code;
    return this;
  },
  json(body) {
    this.body = body;
    return this;
  },
});

const setOtpConfig = () => {
  process.env.MsgCustomerId = "test-customer";
  process.env.AuthTokenMSG = "test-token";
};

test.afterEach(() => {
  axios.post = originalPost;
  axios.get = originalGet;
  if (originalCustomerId === undefined) delete process.env.MsgCustomerId;
  else process.env.MsgCustomerId = originalCustomerId;
  if (originalAuthToken === undefined) delete process.env.AuthTokenMSG;
  else process.env.AuthTokenMSG = originalAuthToken;
});

test("sendOtp forwards the phone details and returns provider verification data", async () => {
  setOtpConfig();
  let requestConfig;
  axios.post = async (_url, _body, config) => {
    requestConfig = config;
    return {
      data: {
        responseCode: "200",
        message: "OTP sent",
        data: { verificationId: "verify-1", mobileNumber: "9876543210", transactionId: "tx-1" },
      },
    };
  };
  const response = mockResponse();

  await sendOtp({ body: { countryCode: "91", mobileNumber: "9876543210" } }, response);

  assert.equal(requestConfig.params.customerId, "test-customer");
  assert.equal(requestConfig.params.mobileNumber, "9876543210");
  assert.equal(requestConfig.timeout, 15000);
  assert.equal(response.statusCode, 200);
  assert.equal(response.body.data.verificationId, "verify-1");
});

test("sendOtp returns a service error when configuration is missing", async () => {
  delete process.env.MsgCustomerId;
  delete process.env.AuthTokenMSG;
  const response = mockResponse();

  await sendOtp({ body: { countryCode: "91", mobileNumber: "9876543210" } }, response);

  assert.equal(response.statusCode, 503);
  assert.match(response.body.message, /not configured/i);
});

test("sendOtp returns a bounded error when the provider rejects the request", async () => {
  setOtpConfig();
  axios.post = async () => ({ data: { responseCode: "400", message: "Invalid number" } });
  const response = mockResponse();

  await sendOtp({ body: { countryCode: "91", mobileNumber: "invalid" } }, response);

  assert.equal(response.statusCode, 502);
  assert.equal(response.body.message, "Invalid number");
});

test("validateOtp returns the provider validation result", async () => {
  setOtpConfig();
  let requestConfig;
  axios.get = async (_url, config) => {
    requestConfig = config;
    return {
      data: {
        responseCode: 200,
        message: "Validated",
        data: {
          responseCode: 200,
          verificationId: "verify-2",
          verificationStatus: "VERIFIED",
          mobileNumber: "9876543210",
          transactionId: "tx-2",
          errorMessage: "",
        },
      },
    };
  };
  const response = mockResponse();

  await validateOtp({
    body: { countryCode: "91", mobileNumber: "9876543210", verificationId: "verify-2", code: "123456" },
  }, response);

  assert.equal(requestConfig.params.code, "123456");
  assert.equal(response.statusCode, 200);
  assert.equal(response.body.data.verificationStatus, "VERIFIED");
});

test("admin save middleware hashes a plain password under Mongoose 9", async () => {
  const admin = new Admin({
    name: "Test Admin",
    email: "admin@example.test",
    password: "test-password",
  });

  await Admin.schema.s.hooks.execPre("save", admin, []);

  assert.notEqual(admin.password, "test-password");
  assert.equal(await bcrypt.compare("test-password", admin.password), true);
});
