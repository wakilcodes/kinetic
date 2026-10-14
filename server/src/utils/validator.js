import { z } from 'zod';

// Consistent market update message schema as required by Section 11
export const MarketUpdateSchema = z.object({
  type: z.literal('market.update'),
  symbol: z.string().min(1),
  value: z.number().nullable(),
  changePercent: z.number().nullable(),
  source: z.string().min(1),
  timestamp: z.string().datetime({ offset: true }).or(z.string()),
  isDelayed: z.boolean().nullable()
});

// AI Analyze request schema
export const AIAnalyzeRequestSchema = z.object({
  title: z.string().min(3).max(500),
  text: z.string().optional().default('')
});

// Alert rule schema
export const AlertRuleSchema = z.object({
  type: z.enum(['price', 'calendar', 'news']),
  symbol: z.string().optional(),
  condition: z.enum(['above', 'below']).optional(),
  value: z.number().optional(),
  keyword: z.string().optional(),
  eventId: z.string().optional()
});
