import { Router } from 'express';
import { authenticate } from '../middleware/auth';
import { upload } from '../middleware/upload';
import * as uploadController from '../controllers/upload.controller';

const router = Router();

router.use(authenticate);

// "file" corresponds to the field name in FormData
router.post('/', upload.single('file'), uploadController.uploadAttachment);
router.get('/task/:taskId', uploadController.getTaskAttachments);

export default router;
