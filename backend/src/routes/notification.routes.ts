import { Router } from 'express';
import { authenticate } from '../middleware/auth';
import * as notificationController from '../controllers/notification.controller';

const router = Router();

router.use(authenticate);

// In a real app, this might be called internally rather than exposed via API, 
// but exposed here for testing/webhook purposes.
router.post('/', notificationController.triggerNotification);

export default router;
