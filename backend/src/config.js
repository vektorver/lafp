function required(name) {
  const value = process.env[name];
  if (!value) throw new Error(`Missing env: ${name}`);
  return value;
}

export const config = {
  port: Number(process.env.PORT) || 4000,
  postgrestUrl: required('POSTGREST_URL'),
  postgrestJwtSecret: required('PGRST_JWT_SECRET'),
  jwtSecret: required('JWT_SECRET'),
  jwtTtl: process.env.JWT_TTL || '7d',
  s3: {
    host: process.env.S3_HOST || 'storage',
    port: Number(process.env.S3_PORT) || 9000,
    useSSL: process.env.S3_USE_SSL === 'true',
    accessKey: required('S3_ACCESS_KEY'),
    secretKey: required('S3_SECRET_KEY'),
    bucket: process.env.S3_BUCKET || 'uploads',
  },
  amqpUrl: required('AMQP_URL'),
  analysisQueue: process.env.ANALYSIS_QUEUE || 'analysis.requests',
  admin: {
    email: process.env.ADMIN_EMAIL?.trim().toLowerCase() || '',
    password: process.env.ADMIN_PASSWORD || '',
    name: process.env.ADMIN_NAME || 'Администратор',
  },
};
