import { Router } from 'express';
import { setRedisController, getQuoteOfDayController } from '../controllers/quoteControllers';

export const quoteRouter = Router();

quoteRouter.get('/', (req, res) => {
  res.send('Live');
});

// quoteRouter.get('/v1/limits');
// quoteRouter.get('/v1/version');
// quoteRouter.get('/v1/metrics');
quoteRouter.post('/tmp/setRedis', setRedisController);
quoteRouter.get('/quoteOfDay', getQuoteOfDayController);
