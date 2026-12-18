import assert from 'node:assert/strict';
import { once } from 'node:events';
import { mkdtemp, readFile, readdir, rmdir, unlink } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { after, before, test } from 'node:test';
import app from '../src/app.js';

let server;
let directory;
let origin;

before(async () => {
    directory = await mkdtemp(join(tmpdir(), 'wellcom-forms-'));
    app.set('applicationsDirectory', directory);
    server = app.listen(0, '127.0.0.1');
    await once(server, 'listening');
    origin = 'http://127.0.0.1:' + server.address().port;
});

after(async () => {
    server.close();
    for (const file of await readdir(directory)) {
        assert.match(file, /^[\da-f-]{36}\.json$/);
        await unlink(join(directory, file));
    }
    await rmdir(directory);
});

function submit(fields, headers = {}) {
    const body = new URLSearchParams({
        name: ' Тест ', phone: '+7 (999) 000-00-00', consent: 'yes', ...fields
    });
    return fetch(origin + '/applications/', { method: 'POST', body, headers, redirect: 'manual' });
}

test('Некорректные данные не записываются и не отражаются в HTML', async () => {
    for (const invalid of [
        { name: '<b>Тест</b>' }, { phone: '+7999000\n0000' }, { source: '/../private/' },
        { subject: 'Заявка\r\nподмена' }, { email: 'a@b..' }, { message: 'a'.repeat(2001) }
    ]) {
        const result = await submit(invalid);
        assert.equal(result.status, 400);
        assert.doesNotMatch(await result.text(), /<b>Тест<\/b>/);
    }
    assert.equal((await submit({}, { 'Content-Type': 'application/x-www-form-urlencoded;charset=utf-16' })).status, 415);
    assert.equal((await submit({}, { 'Sec-Fetch-Site': 'cross-site' })).status, 403);
    assert.deepEqual(await readdir(directory), []);
});

test('Одновременные заявка и отклик сохраняются отдельно и недоступны через HTTP', async () => {
    const responses = await Promise.all([
        submit({ subject: 'Хит', source: '/private/internet' }),
        submit({ email: 'test@example.invalid', message: 'О себе\nВторая строка', source: '/about/vacancy/' })
    ]);
    for (const response of responses) {
        assert.equal(response.status, 303);
        assert.equal(response.headers.get('location'), '/applications/thanks/');
    }
    const files = await readdir(directory);
    assert.equal(files.length, 2);
    const records = [];
    for (const file of files) {
        const record = JSON.parse(await readFile(join(directory, file), 'utf8'));
        assert.equal(record.phone, '+79990000000');
        assert.equal(record.name, 'Тест');
        assert.equal((await fetch(origin + '/storage/applications/' + file)).status, 404);
        records.push(record);
    }
    assert.ok(records.some(record => record.subject === 'Хит' && record.source === '/private/internet'));
    assert.ok(records.some(record => record.message === 'О себе\nВторая строка' && record.email === 'test@example.invalid'));
});
