import { Router, Request, Response } from 'express';

const router = Router();

function notConfigured(_req: Request, res: Response) {
  return res.status(501).json({ error: 'Enterprise SSO is not configured.' });
}

router.get('/login', notConfigured);
router.post('/callback', notConfigured);

export default router;
