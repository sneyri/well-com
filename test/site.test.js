import { readFileSync, readdirSync } from 'node:fs';
import assert from 'node:assert/strict';
import { once } from 'node:events';
import { after, before, test } from 'node:test';
import app from '../src/app.js';
import loadJson from '../src/utils/loadJson.js';

let server;
let origin;

before(async () => {
    server = app.listen(0, '127.0.0.1');
    await once(server, 'listening');
    origin = 'http://127.0.0.1:' + server.address().port;
});

after(() => server.close());

test('Внутренние ссылки, якоря, документы и изображения доступны локально', async () => {
    const pages = new Map();
    const queue = new Set(['/']);
    const fragments = [];

    for (const path of queue) {
        const response = await fetch(origin + path, { redirect: 'manual' });
        assert.equal(response.status, 200, path);

        if (!response.headers.get('content-type')?.includes('text/html')) {
            await response.body.cancel();
            continue;
        }

        const html = await response.text();
        pages.set(path, html);
        assert.match(html, /<h1\b/, path);
        assert.doesNotMatch(html, /�|href=""|src=""|https:\/\/well-comm\.ru\//, path);

        // Проверяем также фоновые изображения из CSS-переменных в разметке.
        for (const match of html.matchAll(/(?:href="|src="|url\(')([^"']+)/g)) {
            const url = new URL(match[1], origin + path);
            if (url.origin !== origin) {
                continue;
            }
            queue.add(url.pathname);
            if (url.hash) {
                fragments.push(url);
            }
        }
    }

    for (const url of fragments) {
        assert.ok(pages.get(url.pathname)?.includes('id="' + url.hash.slice(1) + '"'), url.href);
    }
    for (const section of ['business', 'service-pages', 'payments']) {
        for (const path of Object.keys(loadJson(section))) {
            assert.ok(pages.has(path), path);
        }
    }
    assert.equal(pages.size, 33);
});

test('В каталоге есть все тарифы, в том числе социальные', () => {
    const plans = loadJson('plans');
    const catalog = loadJson('service-pages')['/private/tariffs/'];
    const ids = catalog.groups.flatMap(group => group.plans);
    assert.equal(ids.length, 22);
    assert.deepEqual(ids.sort(), Object.keys(plans).sort());
    for (const plan of Object.values(plans)) {
        assert.ok(Number.isInteger(plan.price) && plan.price >= 0, plan.name);
    }
});

test('Невалидная заявка не принимается', async () => {
    const valid = { name: 'Тест', phone: '+79990000000', consent: 'yes' };
    for (const invalid of [{ phone: '123' }, { name: ' ' }, { consent: '' }, { email: 'не почта' }]) {
        const response = await fetch(origin + '/applications/', {
            method: 'POST',
            body: new URLSearchParams({ ...valid, ...invalid }),
            redirect: 'manual'
        });
        assert.equal(response.status, 400);
        assert.match(await response.text(), /Не удалось отправить заявку/);
    }
});

test('Сервер ограничивает размер формы и возвращает 404 для неизвестного адреса', async () => {
    const response = await fetch(origin + '/applications/', {
        method: 'POST',
        body: new URLSearchParams({ name: 'a'.repeat(35000) })
    });
    assert.equal(response.status, 413);
    const missing = await fetch(origin + '/does-not-exist/');
    assert.equal(missing.status, 404);
});

test('Данные страниц не содержат HTML, а EJS экранирует значения', () => {
    const data = new URL('../data/', import.meta.url);
    for (const file of readdirSync(data)) {
        if (file.endsWith('.json')) {
            const content = readFileSync(new URL(file, data), 'utf8');
            assert.doesNotMatch(content, /<\/?[a-z][^>]*>/i, file);
        }
    }

    const views = new URL('../views/', import.meta.url);
    for (const file of readdirSync(views, { recursive: true })) {
        if (!file.endsWith('.ejs')) {
            continue;
        }
        const template = readFileSync(new URL(file.replaceAll('\\', '/'), views), 'utf8');
        for (const [, expression] of template.matchAll(/<%-([\s\S]+?)%>/g)) {
            if (file === 'layout.ejs' && expression.trim() === 'body') {
                continue;
            }
            assert.match(expression.trim(), /^include\(/, file);
        }
    }
});

test('Услуги используют общий каталог карточек и опций', () => {
    const cards = [...loadJson('private-cards'), ...loadJson('business-cards')];
    const urls = new Set(cards.map(card => card.url));
    assert.equal(urls.size, cards.length);

    const services = { ...loadJson('service-pages'), ...loadJson('business') };
    for (const [url, page] of Object.entries(services)) {
        const links = page.cards ?? services[page.parent].cards;
        for (const link of links) {
            assert.ok(urls.has(link), url + ' → ' + link);
        }
    }

    const options = loadJson('plan-options');
    for (const plan of Object.values(loadJson('plans'))) {
        for (const key of plan.options.concat(plan.extra || [])) {
            assert.ok(Number.isInteger(options[key]?.price), plan.name + ' → ' + key);
        }
    }
});

test('Старые адреса акций, документов и автоматизации сохраняют назначение', async () => {
    const stocks = await fetch(origin + '/private/promotions/', { redirect: 'manual' });
    assert.equal(stocks.status, 200);
    assert.match(await stocks.text(), /<h1[^>]*>Акции<\/h1>/);

    const redirects = [
        ['/about/documents/', '/about/#docs'],
        ['/dlya-businessa/avtomatizatsiya-biznesa/', 'https://wellcom-its.ru/']
    ];
    for (const [path, destination] of redirects) {
        const response = await fetch(origin + path, { redirect: 'manual' });
        assert.equal(response.status, 302, path);
        assert.equal(response.headers.get('location'), destination);
    }
});

test('У каждого бизнес-тарифа есть три скорости и три дополнительные опции', () => {
    const page = loadJson('business')['/dlya-businessa/internet-dlya-biznesa/'];
    assert.equal(page.plans.length, 4);
    assert.equal(page.extras.length, 3);
    for (const plan of page.plans) {
        assert.equal(plan.speeds.length, 3, plan.name);
        for (const option of [...plan.speeds, ...page.extras]) {
            assert.ok(Number.isInteger(option.price) && option.price > 0, option.name);
        }
    }
});
