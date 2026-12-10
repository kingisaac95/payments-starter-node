import express, { type NextFunction, type Request, type Response } from "express";
import { requireApiKey } from "./auth.js";
import type { Config } from "./config.js";
import type { CustomerRepository } from "./customers/customer.js";
import type { PaymentRepository } from "./payments/paymentRepository.js";
import { paymentRoutes } from "./payments/paymentRoutes.js";

export interface AppDependencies {
  config: Config;
  customerRepository: CustomerRepository;
  paymentRepository: PaymentRepository;
}

const LOCALHOST_ORIGIN = /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/;

function allowLocalhostCors(request: Request, response: Response, next: NextFunction) {
  const origin = request.header("origin");
  if (origin && LOCALHOST_ORIGIN.test(origin)) {
    response.setHeader("Access-Control-Allow-Origin", origin);
    response.setHeader("Vary", "Origin");
    response.setHeader("Access-Control-Allow-Methods", "GET,POST,PUT,PATCH,DELETE,OPTIONS");
    response.setHeader("Access-Control-Allow-Headers", request.header("access-control-request-headers") ?? "*");
  }
  if (request.method === "OPTIONS") {
    response.sendStatus(204);
    return;
  }
  next();
}

export function createApp({ customerRepository, paymentRepository }: AppDependencies) {
  const app = express();

  app.use(allowLocalhostCors);
  app.use(express.json());

  app.get("/health", (_request, response) => {
    response.json({ status: "ok" });
  });

  app.use("/payments", requireApiKey(customerRepository), paymentRoutes(paymentRepository));

  app.use((error: Error, _request: Request, response: Response, _next: NextFunction) => {
    console.error(error);
    response.status(500).json({ status: 500, message: "Internal server error" });
  });

  return app;
}
