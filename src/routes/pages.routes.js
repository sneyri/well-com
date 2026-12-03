import { Router } from 'express';
import pagesController from '../controllers/pages.controller.js';

const router = Router();

router.get('/', pagesController.home);
router.get('/individuals', pagesController.individuals);
router.get('/buisiness', pagesController.business);


export default router;
