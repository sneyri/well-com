import { Router } from 'express';
import pagesController from '../controllers/pages.controller.js';

const router = Router();

router.get('/', pagesController.home);
router.get('/private', pagesController.individuals);
router.get('/dlya-businessa', pagesController.business);


export default router;
