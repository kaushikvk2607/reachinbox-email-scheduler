import { Router } from 'express';
import multer from 'multer';
import {
  scheduleEmail,
  scheduleBulkEmails,
  getScheduledEmails,
  getSentEmails,
} from '../controllers/emailController';

const router = Router();
const upload = multer({ storage: multer.memoryStorage() });

router.post('/schedule', scheduleEmail);
router.post('/schedule/bulk', upload.single('file'), scheduleBulkEmails);
router.get('/scheduled', getScheduledEmails);
router.get('/sent', getSentEmails);

export default router;
