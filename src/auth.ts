import type { NextFunction, Request, Response } from "express";
import type { Customer, CustomerRepository } from "./customers/customer.js";

declare global {
  namespace Express {
    interface Locals {
      customer: Customer;
    }
  }
}

export const API_KEY_HEADER = "x-api-key";

export function requireApiKey(customerRepository: CustomerRepository) {
  return async (request: Request, response: Response, next: NextFunction) => {
    const apiKey = request.header(API_KEY_HEADER);
    const customer = apiKey ? await customerRepository.findByApiKey(apiKey) : undefined;
    if (!customer) {
      response.status(401).json({ status: 401, message: "Missing or invalid API key" });
      return;
    }
    response.locals.customer = customer;
    next();
  };
}
