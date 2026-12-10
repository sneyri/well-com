import app from './app.js';
import dotenv from 'dotenv';
dotenv.config();

const PORT = Number(process.env.PORT || 3000);

if (!Number.isInteger(PORT) || PORT < 1 || PORT > 65535) {
    console.error('Ошибка: некорректное значение PORT');
    process.exit(1);
}

const server = app.listen(PORT);

server.on('listening', () => {
    console.log(`Server running on http://localhost:${PORT}`);
});

server.on('error', (err) => {
    if (err.code === 'EADDRINUSE') {
        console.error(`Ошибка: порт ${PORT} уже занят`);
    } else {
        console.error(`Ошибка запуска: ${err.message}`);
    }
    process.exitCode = 1;
});
