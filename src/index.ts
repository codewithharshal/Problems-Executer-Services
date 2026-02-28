import express, { Express } from 'express';
import serverConfig from './config/serverConfig.js';

import apiRouter from './routes/index.js';
import SampleWorker from './workers/SampleWorker.js';

import bullBoardAdapter from './config/bullBoardConfig.js';

import runJavaContainer from './containers/runJavaDockerContainer.js';
// import runPythonContainer from './containers/runPythonDockerContainer.js';
// import runCppContainer from './containers/runCppDockerContainer.js';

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

    const code = `import java.util.Scanner;

public class Main {
    public static void main(String[] args) {

        Scanner sc = new Scanner(System.in);

        System.out.print("Enter a number: ");
        int n = sc.nextInt();

        for (int i = 1; i <= n; i++) {
            System.out.println(i);
        }

        sc.close();
    }
}`;
    const testCase = `10`;

    runJavaContainer(code, testCase);
});
