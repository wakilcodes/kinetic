import { Router } from 'express';
import { getCalendarEvents } from '../providers/calendarProvider.js';

const router = Router();

router.get('/', async (req, res, next) => {
  try {
    const { currency, impact, category } = req.query;
    const events = await getCalendarEvents({ currency, impact, category });
    res.json(events);
  } catch (err) {
    next(err);
  }
});

export default router;
