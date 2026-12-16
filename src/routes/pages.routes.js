import { Router } from 'express';
import pagesController from '../controllers/pages.controller.js';
import loadJson from '../utils/loadJson.js';

const router = Router();

router.get('/', pagesController.home);
router.get('/private', pagesController.individuals);
router.get('/dlya-businessa', pagesController.business);
router.get('/about', pagesController.about);
router.get('/help', pagesController.help);
router.get('/contacts', pagesController.contacts);

for (const section of loadJson('navigation')) {
    for (const item of section.children ?? []) {
        if (item.url !== '/contacts/') {
            router.get(item.url, pagesController.service(item, section));
        }
    }
}

export default router;
