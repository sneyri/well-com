import fs from 'fs';

export default function loadJson(filename) {
    return JSON.parse(
        fs.readFileSync(
            new URL(`../../data/${filename}.json`, import.meta.url),
            'utf-8'
        )
    );
}
