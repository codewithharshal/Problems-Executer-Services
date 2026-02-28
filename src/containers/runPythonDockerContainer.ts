import { PYTHON_IMAGE } from '../utils/constants.js';
import createContainer from './containerFactory.js';
import decodeDockerStream from './dockerHelper.js';
import pullImage from './pullImage.js';

async function runPythonContainer(code: string, inputTestCase: string) {
    const rawLogBuffer: Buffer[] = [];
    await pullImage(PYTHON_IMAGE);
    console.log('Initialising a new python docker container');
    const runCommand = `echo '${code.replace(/'/g, `'\\"`)}' > test.py && echo '${inputTestCase.replace(/'/g, `'\\"`)}' | python3 test.py`;
    console.log(runCommand);

    const pythonDockerContainer = await createContainer(PYTHON_IMAGE, [
        '/bin/sh',
        '-c',
        runCommand,
    ]);

    // starting container
    await pythonDockerContainer.start();

    console.log('Started the docker continer');

    const loggerStream = await pythonDockerContainer.logs({
        stdout: true,
        stderr: true,
        timestamps: true,
        follow: true,
    });

    loggerStream.on('data', (chunk) => {
        rawLogBuffer.push(chunk);
    });

    await new Promise((res) => {
        loggerStream.on('end', () => {
            console.log(rawLogBuffer);
            const completeBuffer = Buffer.concat(rawLogBuffer);
            const decodeStream = decodeDockerStream(completeBuffer);
            console.log(decodeStream);
            console.log(decodeStream.stdout);
            console.log(decodeStream.stderr);
            res(decodeDockerStream);
        });
    });
    await pythonDockerContainer.remove();
}

export default runPythonContainer;
