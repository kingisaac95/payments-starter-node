import { createApp } from "./app.js";
import { loadConfig } from "./config.js";
import { CustomerRepository } from "./customers/customer.js";
import { PaymentRepository } from "./payments/paymentRepository.js";
import { seed } from "./seed.js";

const config = loadConfig();
const customerRepository = new CustomerRepository();
const paymentRepository = new PaymentRepository();

if (config.seed.enabled) {
  await seed(customerRepository, paymentRepository, config.seed);
  console.log(`Seeded 2 customers and ${config.seed.paymentCount} payments`);
}

createApp({ config, customerRepository, paymentRepository }).listen(config.port, () => {
  console.log(`Payments API listening on http://localhost:${config.port}`);
});
