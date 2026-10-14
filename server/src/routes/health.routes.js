import { Router } from 'express';

const router = Router();

router.get('/', (req, res) => {
  res.json({
    ok: true,
    service: 'KineTic GLOBUS INTELLIGENCE Core API',
    uptime: process.uptime(),
    timestamp: new Date().toISOString(),
    mode: process.env.DATA_MODE || 'DEMO',
    version: '1.0.0'
  });
});

export default router;
