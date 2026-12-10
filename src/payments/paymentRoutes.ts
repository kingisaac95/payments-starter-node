import { Router } from "express";
import { toPaymentResponse } from "./payment.js";
import type { PaymentRepository } from "./paymentRepository.js";

const DEFAULT_PAGE_SIZE = 20;
const MAX_PAGE_SIZE = 100;

function parseNonNegativeInteger(value: unknown, fallback: number): number | undefined {
  if (value === undefined) {
    return fallback;
  }
  const parsed = Number(value);
  return Number.isInteger(parsed) && parsed >= 0 ? parsed : undefined;
}

export function paymentRoutes(paymentRepository: PaymentRepository): Router {
  const router = Router();

  router.get("/", async (request, response) => {
    const page = parseNonNegativeInteger(request.query.page, 0);
    const size = parseNonNegativeInteger(request.query.size, DEFAULT_PAGE_SIZE);
    if (page === undefined || size === undefined || size < 1 || size > MAX_PAGE_SIZE) {
      response.status(400).json({
        status: 400,
        message: `page must be 0 or more and size must be between 1 and ${MAX_PAGE_SIZE}`,
      });
      return;
    }
    const { customer } = response.locals;
    const result = await paymentRepository.findPageByCustomerId(customer.id, page, size);
    response.json({ ...result, items: result.items.map(toPaymentResponse) });
  });

  router.get("/:id", async (request, response) => {
    const { customer } = response.locals;
    const payment = await paymentRepository.findByIdAndCustomerId(request.params.id, customer.id);
    if (!payment) {
      response.status(404).json({ status: 404, message: "Payment not found" });
      return;
    }
    response.json(toPaymentResponse(payment));
  });

  return router;
}
