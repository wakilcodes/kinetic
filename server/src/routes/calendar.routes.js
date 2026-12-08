import { Router } from 'express';
import { getCalendarEvents } from '../providers/calendarProvider.js';

const router = Router();

router.get('/', async (req, res, next) => {
  try {
    const { currency, country, impact, category, upcomingOnly, refresh } = req.query;
    const events = await getCalendarEvents(
      { currency, country, impact, category, upcomingOnly },
      refresh === 'true'
    );
    res.json(events);
  } catch (err) {
    next(err);
  }
});

export default router;
