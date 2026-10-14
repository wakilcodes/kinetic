import { Router } from 'express';
import { AIAnalyzeRequestSchema } from '../utils/validator.js';
import { generateImpactIntelligence } from '../providers/aiProvider.js';

const router = Router();

router.post('/analyze', async (req, res, next) => {
  try {
    const validation = AIAnalyzeRequestSchema.safeParse(req.body);
    if (!validation.success) {
      return res.status(400).json({
        error: 'ValidationError',
        details: validation.error.issues
      });
    }

    const { title, text } = validation.data;
    const result = await generateImpactIntelligence({ title, text });
    res.json(result);
  } catch (err) {
    next(err);
  }
});

export default router;
