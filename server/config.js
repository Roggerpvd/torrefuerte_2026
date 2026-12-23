import path from 'node:path';

/** Carpeta de datos cuando se guarda en archivo (desarrollo o un servidor propio). */
export const DIR = path.resolve(process.env.DATA_DIR || 'data');

/** Credenciales REST de Upstash Redis (las inyecta Vercel al conectar la integración). */
export const REDIS_URL = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL || '';
export const REDIS_TOKEN = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN || '';
/** Redis de Vercel (entrega solo REDIS_URL) */
export const REDIS_TCP = process.env.REDIS_URL || '';
export const usaRedis = Boolean((REDIS_URL && REDIS_TOKEN) || REDIS_TCP);
