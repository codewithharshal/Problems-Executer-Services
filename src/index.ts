import express, { Express } from 'express';
import serverConfig from './config/serverConfig.js';

import apiRouter from './routes/index.js';
import sampleQueueProducer from './producers/sampleQueueProducer.js';
import SampleWorker from './workers/SampleWorker.js';

const app: Express = express();

app.use('/api', apiRouter);

app.listen(serverConfig.PORT, () => {
    console.log(`Server started at http://localhost:${serverConfig.PORT}`);

    SampleWorker('SampleQueue');

    sampleQueueProducer('SampleJob', {
        name: 'Sanket',
        company: 'Microsoft',
        position: 'SDE 2 L61',
        locatiion: 'Remote | BLR | Noida',
    });
});
