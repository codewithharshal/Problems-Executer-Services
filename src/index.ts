import express, { Express } from 'express';
import serverConfig from './config/serverConfig.js';

import apiRouter from './routes/index.js';

import bullBoardAdapter from './config/bullBoardConfig.js';
import { submission_queue } from './utils/constants.js';
import SubmissionWorker from './workers/SubmissionWorker.js';

const app: Express = express();

app.use(express.json());
app.use(express.text());
app.use(express.urlencoded({ extended: true }));

app.use('/api', apiRouter);
app.use('/ui', bullBoardAdapter.getRouter());

app.listen(serverConfig.PORT, () => {
    `Server started at http://localhost:${serverConfig.PORT}`;
    `BullBoard dashboard running on: http://localhost:${serverConfig.PORT}/ui`;

    SubmissionWorker(submission_queue); // manages job insides queues
});
