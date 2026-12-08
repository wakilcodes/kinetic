import { Router } from 'express';
import { getNewsArticles } from '../providers/newsProvider.js';

const router = Router();

router.get('/', async (req, res, next) => {
  try {
    const { category, refresh } = req.query;
    const news = await getNewsArticles(category, refresh === 'true');
    res.json(news);
  } catch (err) {
    next(err);
  }
});

export default router;
