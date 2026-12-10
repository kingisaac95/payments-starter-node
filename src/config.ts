export interface Config {
  port: number;
  providerWebhookSecret: string;
  seed: {
    enabled: boolean;
    paymentCount: number;
    randomSeed: number;
  };
}

export function loadConfig(env: NodeJS.ProcessEnv = process.env): Config {
  return {
    port: Number(env.PORT ?? 8080),
    providerWebhookSecret: env.PROVIDER_WEBHOOK_SECRET ?? "whsec_demo_9f2c4a7e1b",
    seed: {
      enabled: (env.SEED_ENABLED ?? "true") === "true",
      paymentCount: Number(env.SEED_PAYMENT_COUNT ?? 5000),
      randomSeed: Number(env.SEED_RANDOM_SEED ?? 42),
    },
  };
}
