import type { CustomerRepository } from "./customers/customer.js";
import type { Payment, PaymentStatus } from "./payments/payment.js";
import type { PaymentRepository } from "./payments/paymentRepository.js";

export const ACME = { id: "cus_acme", name: "Acme Trading LLC", apiKey: "test_key_acme" };
export const GLOBEX = { id: "cus_globex", name: "Globex Retail", apiKey: "test_key_globex" };

const CURRENCIES = ["AED", "SAR", "USD"];
const HISTORY_MS = 90 * 24 * 60 * 60 * 1000;

function seededRandom(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let value = state;
    value = Math.imul(value ^ (value >>> 15), value | 1);
    value ^= value + Math.imul(value ^ (value >>> 7), value | 61);
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
  };
}

function seededUuid(random: () => number): string {
  const hex = Array.from({ length: 32 }, () => Math.floor(random() * 16).toString(16)).join("");
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-4${hex.slice(13, 16)}-a${hex.slice(17, 20)}-${hex.slice(20)}`;
}

function randomStatus(random: () => number): PaymentStatus {
  const roll = random() * 100;
  if (roll < 70) return "COMPLETED";
  if (roll < 82) return "PENDING";
  if (roll < 90) return "PROCESSING";
  return "FAILED";
}

export async function seed(
  customerRepository: CustomerRepository,
  paymentRepository: PaymentRepository,
  options: { paymentCount: number; randomSeed: number },
): Promise<void> {
  if ((await customerRepository.count()) > 0) {
    return;
  }
  await customerRepository.saveAll([ACME, GLOBEX]);

  const random = seededRandom(options.randomSeed);
  const now = Math.floor(Date.now() / 1000) * 1000;
  const payments: Payment[] = [];
  for (let index = 0; index < options.paymentCount; index++) {
    const createdAt = new Date(now - Math.floor(random() * HISTORY_MS)).toISOString();
    payments.push({
      id: seededUuid(random),
      customerId: random() < 0.7 ? ACME.id : GLOBEX.id,
      reference: `INV-${String(100_000 + index).padStart(6, "0")}`,
      amount: (5 + random() * 9_995).toFixed(2),
      currency: CURRENCIES[Math.floor(random() * CURRENCIES.length)] ?? "AED",
      status: randomStatus(random),
      createdAt,
      updatedAt: createdAt,
    });
  }
  await paymentRepository.saveAll(payments);
}
