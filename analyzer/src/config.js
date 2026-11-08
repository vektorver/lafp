function required(name) {
  const value = process.env[name];
  if (!value) throw new Error(`Missing env: ${name}`);
  return value;
}

export const config = {
  postgrestUrl: required('POSTGREST_URL'),
  postgrestJwtSecret: required('PGRST_JWT_SECRET'),
  amqpUrl: required('AMQP_URL'),
  queue: process.env.ANALYSIS_QUEUE || 'analysis.requests',
  maxAttempts: Number(process.env.ANALYSIS_MAX_ATTEMPTS) || 3,
  retryDelayMs: Number(process.env.ANALYSIS_RETRY_DELAY_MS) || 15000,
  s3: {
    host: process.env.S3_HOST || 'storage',
    port: Number(process.env.S3_PORT) || 9000,
    useSSL: process.env.S3_USE_SSL === 'true',
    accessKey: required('S3_ACCESS_KEY'),
    secretKey: required('S3_SECRET_KEY'),
    bucket: process.env.S3_BUCKET || 'uploads',
  },
  llm: {
    apiKey: process.env.LLM_API_KEY || '',
    baseURL: process.env.LLM_BASE_URL || 'https://foundation-models.api.cloud.ru/v1',
    model: process.env.LLM_MODEL || 'deepseek-ai/DeepSeek-V4-Pro',
    maxTokens: Number(process.env.LLM_MAX_TOKENS) || 16000,
    timeoutMs: Number(process.env.LLM_TIMEOUT_MS) || 300000,
  },
};
