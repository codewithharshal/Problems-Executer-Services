import express, { Express } from 'express';
import serverConfig from './config/serverConfig.js';

import apiRouter from './routes/index.js';

import bullBoardAdapter from './config/bullBoardConfig.js';
import SubmissionWorker from './workers/SubmissionWorker.js';
import { submission_queue } from './utils/constants.js';

const app: Express = express();

app.use(express.json());
app.use(express.text());
app.use(express.urlencoded({ extended: true }));

app.use('/api', apiRouter);
app.use('/ui', bullBoardAdapter.getRouter());

app.listen(serverConfig.PORT, () => {
    console.log(`Server started at http://localhost:${serverConfig.PORT}`);
    console.log(`BullBoard dashboard running on: http://localhost:${serverConfig.PORT}/ui`);
    SubmissionWorker(submission_queue);
});
