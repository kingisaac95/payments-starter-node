import type { Payment, PaymentStatus } from "./payment.js";

export interface Page<T> {
  items: T[];
  page: number;
  size: number;
  totalItems: number;
  totalPages: number;
}

// In-memory stand-in for a database table. Methods are async so the code
// reads the same as it would against a real database client.
export class PaymentRepository {
  private readonly paymentsById = new Map<string, Payment>();

  async saveAll(payments: Payment[]): Promise<void> {
    for (const payment of payments) {
      this.paymentsById.set(payment.id, { ...payment });
    }
  }

  async findAll(): Promise<Payment[]> {
    return [...this.paymentsById.values()].map((payment) => ({ ...payment }));
  }

  async findById(id: string): Promise<Payment | undefined> {
    const payment = this.paymentsById.get(id);
    return payment && { ...payment };
  }

  async findByIdAndCustomerId(id: string, customerId: string): Promise<Payment | undefined> {
    const payment = await this.findById(id);
    return payment?.customerId === customerId ? payment : undefined;
  }

  async findPageByCustomerId(customerId: string, page: number, size: number): Promise<Page<Payment>> {
    const matching = [...this.paymentsById.values()]
      .filter((payment) => payment.customerId === customerId)
      .sort((left, right) => right.createdAt.localeCompare(left.createdAt));
    const start = page * size;
    return {
      items: matching.slice(start, start + size).map((payment) => ({ ...payment })),
      page,
      size,
      totalItems: matching.length,
      totalPages: Math.ceil(matching.length / size),
    };
  }

  async updateStatus(id: string, status: PaymentStatus, at: string): Promise<Payment | undefined> {
    const payment = this.paymentsById.get(id);
    if (!payment) {
      return undefined;
    }
    payment.status = status;
    payment.updatedAt = at;
    return { ...payment };
  }
}
