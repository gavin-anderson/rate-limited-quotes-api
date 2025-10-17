import { Router } from 'express';
import { setRedisController } from '../controllers/quoteControllers';

export const quoteRouter = Router();

quoteRouter.get('/', (req,res)=>{
  res.send('Live');
});

// quoteRouter.get('/v1/healthz');
// quoteRouter.get('/v1/readyz');
// quoteRouter.get('/v1/quotes');
// quoteRouter.post('/v1/quotes:batch');
// quoteRouter.get('/v1/limits');
// quoteRouter.get('/v1/version');
// quoteRouter.get('/v1/metrics');
quoteRouter.post('/tmp/setRedis', setRedisController);