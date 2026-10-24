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
  openai: {
    apiKey: process.env.OPENAI_API_KEY || '',
    baseURL: process.env.OPENAI_BASE_URL || undefined,
    model: process.env.OPENAI_MODEL || 'gpt-5.4-mini',
    timeoutMs: Number(process.env.OPENAI_TIMEOUT_MS) || 180000,
  },
};
