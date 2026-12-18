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
router.get('/private/stocks', pagesController.stocks);
router.get('/channels', pagesController.channels);
router.get(['/about/vacancy', loadJson('vacancy').url], pagesController.jobs);
router.get('/confidentiality', pagesController.terms);

const business = loadJson('business');
for (const section of loadJson('navigation')) {
    if (!['/private/', '/dlya-businessa/'].includes(section.url)) {
        continue;
    }

    const parent = { url: section.url, title: section.footer || section.title };
    for (const item of section.children) {
        if (!item.url.startsWith(section.url) || item.url === '/private/stocks/') {
            continue;
        }

        router.get(item.url, pagesController.service(item, parent));
        for (const tab of business[item.url]?.tabs || []) {
            for (const link of tab.links) {
                router.get(link.url, pagesController.service(link, item));
            }
        }
    }
}

for (const url of Object.keys(loadJson('payments'))) {
    router.get(url, pagesController.payment(url));
}

// Сохраняем старые адреса для закладок.
router.get('/private/promotions', pagesController.stocks);
router.get('/about/documents', (req, res) => res.redirect('/about/#docs'));
router.get('/dlya-businessa/avtomatizatsiya-biznesa', (req, res) => res.redirect('https://wellcom-its.ru/'));

export default router;
