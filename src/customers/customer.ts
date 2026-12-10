export interface Customer {
  id: string;
  name: string;
  apiKey: string;
}

export class CustomerRepository {
  private readonly customersByApiKey = new Map<string, Customer>();

  async saveAll(customers: Customer[]): Promise<void> {
    for (const customer of customers) {
      this.customersByApiKey.set(customer.apiKey, { ...customer });
    }
  }

  async findByApiKey(apiKey: string): Promise<Customer | undefined> {
    const customer = this.customersByApiKey.get(apiKey);
    return customer && { ...customer };
  }

  async count(): Promise<number> {
    return this.customersByApiKey.size;
  }
}
