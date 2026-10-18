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
};
