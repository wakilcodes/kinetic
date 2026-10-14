import { Router } from 'express';
import { getMarketInstruments } from '../providers/marketProvider.js';

const router = Router();

router.get('/', async (req, res, next) => {
  try {
    const instruments = await getMarketInstruments();
    res.json(instruments);
  } catch (err) {
    next(err);
  }
});

export default router;
