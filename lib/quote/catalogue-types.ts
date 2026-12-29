import { z } from 'zod';
import snapshotJson from './catalogue.snapshot.json';

export const catalogueItemSchema = z.object({
  service: z.string(),
  id: z.string(),
  name: z.string(),
  description: z.string().default(''),
  price: z.number(),
  billing: z.enum(['One-time', 'Monthly', 'Setup']),
  unit: z.string().default(''),
  includes: z.array(z.string()).default([]),
  sort: z.number().default(0),
});

export const cataloguePaymentRowSchema = z.object({
  payment: z.string(),
  share: z.number().default(0),
  amount: z.number().default(0),
  when: z.string(),
  waits: z.enum(['Yes', 'No']).default('Yes'),
});

export const cataloguePaymentPlanSchema = z.object({
  name: z.string(),
  payments: z.array(cataloguePaymentRowSchema),
});

export const catalogueSettingsSchema = z.object({
  milestones: z.tuple([z.number(), z.number(), z.number()]).default([10, 30, 60]),
  paymentPlans: z.array(cataloguePaymentPlanSchema).optional(),
  normalPlan: z.string().optional(),
  fx: z
    .object({
      INR: z.number().default(1),
      USD: z.number().default(94.85),
      EUR: z.number().default(108.68),
    })
    .default({ INR: 1, USD: 94.85, EUR: 108.68 }),
  defaultGst: z.number().default(18),
  gstRates: z.array(z.number()).default([0, 5, 12, 18]),
  freeDiscount: z.number().default(10),
});

export const catalogueSchema = z.object({
  ok: z.literal(true),
  version: z.string(),
  updatedAt: z.string(),
  items: z.array(catalogueItemSchema),
  settings: catalogueSettingsSchema,
});

export type CatalogueItem = z.infer<typeof catalogueItemSchema>;
export type CatalogueSettings = z.infer<typeof catalogueSettingsSchema>;
export type CatalogueData = z.infer<typeof catalogueSchema>;

export const FALLBACK_CATALOGUE: CatalogueData = catalogueSchema.parse(snapshotJson);
