import { Router } from 'express';
import apiControllers from '../controllers/api.js';

const router = Router();
router.use('/', apiControllers);
export default router;
