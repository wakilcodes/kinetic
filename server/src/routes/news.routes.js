import { Router } from 'express';
import { getNewsArticles } from '../providers/newsProvider.js';

const router = Router();

router.get('/', async (req, res, next) => {
  try {
    const { category } = req.query;
    const news = await getNewsArticles(category);
    res.json(news);
  } catch (err) {
    next(err);
  }
});

export default router;
