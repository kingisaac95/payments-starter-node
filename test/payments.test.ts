import request from "supertest";
import { beforeAll, describe, expect, it } from "vitest";
import { createApp } from "../src/app.js";
import { loadConfig } from "../src/config.js";
import { CustomerRepository } from "../src/customers/customer.js";
import type { PaymentResponse } from "../src/payments/payment.js";
import { PaymentRepository } from "../src/payments/paymentRepository.js";
import { ACME, GLOBEX, seed } from "../src/seed.js";

const config = loadConfig({});
const customerRepository = new CustomerRepository();
const paymentRepository = new PaymentRepository();
const app = createApp({ config, customerRepository, paymentRepository });

beforeAll(async () => {
  await seed(customerRepository, paymentRepository, { paymentCount: 200, randomSeed: 42 });
});

describe("GET /payments", () => {
  it("rejects a request without an API key", async () => {
    await request(app).get("/payments").expect(401);
  });

  it("rejects an unknown API key", async () => {
    await request(app).get("/payments").set("X-Api-Key", "not_a_real_key").expect(401);
  });

  it("lists only the caller's payments, one page at a time, newest first", async () => {
    const acmePaymentCount = (await paymentRepository.findAll()).filter(
      (payment) => payment.customerId === ACME.id,
    ).length;

    const response = await request(app)
      .get("/payments")
      .query({ size: 5 })
      .set("X-Api-Key", ACME.apiKey)
      .expect(200);

    expect(response.body.items).toHaveLength(5);
    expect(response.body.totalItems).toBe(acmePaymentCount);
    const createdAt = response.body.items.map((payment: PaymentResponse) => payment.createdAt);
    expect(createdAt).toEqual([...createdAt].sort().reverse());
  });

  it("rejects a page size above the limit", async () => {
    await request(app).get("/payments").query({ size: 500 }).set("X-Api-Key", ACME.apiKey).expect(400);
  });
});

describe("GET /payments/:id", () => {
  it("does not return another customer's payment", async () => {
    const globexPayment = (await paymentRepository.findAll()).find((payment) => payment.customerId === GLOBEX.id);
    expect(globexPayment).toBeDefined();

    await request(app).get(`/payments/${globexPayment!.id}`).set("X-Api-Key", ACME.apiKey).expect(404);

    const response = await request(app)
      .get(`/payments/${globexPayment!.id}`)
      .set("X-Api-Key", GLOBEX.apiKey)
      .expect(200);
    expect(response.body.reference).toBe(globexPayment!.reference);
  });
});
