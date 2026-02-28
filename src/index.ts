import express, { Express } from 'express';
import serverConfig from './config/serverConfig.js';

import apiRouter from './routes/index.js';
import SampleWorker from './workers/SampleWorker.js';

import bullBoardAdapter from './config/bullBoardConfig.js';

import runPythonContainer from './containers/runPythonDockerContainer.js';

const app: Express = express();

app.use(express.json());
app.use(express.text());
app.use(express.urlencoded({ extended: true }));

app.use('/api', apiRouter);
app.use('/ui', bullBoardAdapter.getRouter());

app.listen(serverConfig.PORT, () => {
    console.log(`Server started at http://localhost:${serverConfig.PORT}`);
    console.log(`BullBoard dashboard running on: http://localhost:${serverConfig.PORT}/ui`);

    SampleWorker('SampleQueue');

    const code = `x = input()
y = input()
print("value of x is", x)
print("value of y is", y)
`;

    const inputCase = `100
200
`;

    runPythonContainer(code, inputCase);
});
