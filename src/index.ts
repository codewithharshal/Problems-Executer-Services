import express, { Express } from 'express';
import serverConfig from './config/serverConfig.js';

const app: Express = express();

app.get('/ping', (_req, res) => {
    res.json({ message: 'pong' });
});

app.listen(serverConfig.PORT, () => {
    console.log(`Server started at http://localhost:${serverConfig.PORT}`);
});
