import 'dotenv/config';
import { z } from 'zod';

const flag=z.preprocess(value=>{
 if(typeof value!=='string')return value;
 const normalized=value.trim().toLowerCase();
 if(['true','1'].includes(normalized))return true;
 if(['false','0'].includes(normalized))return false;
 return value;
},z.boolean()).default(false);
const schema = z.object({
  NODE_ENV: z.enum(['development', 'staging', 'production']).default('development'),
  PORT: z.coerce.number().int().positive().default(4000),
  DATABASE_URL: z.string().min(1),
  JWT_SECRET: z.string().min(16),
  // Comma-separated browser origins. The default matches the Vite admin dev server.
  CORS_ORIGIN: z.string().default('http://localhost:5173'),
  WEBSITE_MEDIA_DIR: z.string().min(1).default('.data/website-media'),
  NOTIFICATION_EMAIL_ENABLED: flag,
  NOTIFICATION_EMAIL_FROM: z.preprocess(value=>value===''?undefined:value,z.string().email().optional()),
  RESEND_API_KEY: z.preprocess(value=>value===''?undefined:value,z.string().min(1).optional()),
  RESEND_API_URL: z.string().url().default('https://api.resend.com/emails'),
  NOTIFICATION_WHATSAPP_ENABLED: flag,
  WHATSAPP_ACCESS_TOKEN: z.preprocess(value=>value===''?undefined:value,z.string().min(1).optional()),
  WHATSAPP_PHONE_NUMBER_ID: z.preprocess(value=>value===''?undefined:value,z.string().min(1).optional()),
  WHATSAPP_API_URL: z.string().url().default('https://graph.facebook.com/v23.0'),
});

export const env = schema.parse(process.env);
if(env.NODE_ENV==='production' && (env.JWT_SECRET.length<32 || env.JWT_SECRET==='change-me-in-development'))throw Error('Configure a unique production JWT_SECRET of at least 32 characters');
export const corsOrigins = env.CORS_ORIGIN
  .split(',')
  .map((origin) => origin.trim())
  .filter(Boolean);
