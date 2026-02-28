import { JAVA_IMAGE } from '../utils/constants.js';
import createContainer from './containerFactory.js';
import decodeDockerStream from './dockerHelper.js';
import pullImage from './pullImage.js';

async function runJavaContainer(code: string, inputTestCase: string) {
    const rawLogBuffer: Buffer[] = [];

    console.log('Initialising a new Java docker container');
    await pullImage(JAVA_IMAGE);
    const runCommand = `echo '${code.replace(/'/g, `'\\"`)}' > Main.java && javac Main.java && echo '${inputTestCase.replace(/'/g, `'\\"`)}' | java Main`;
    console.log(runCommand);

    const JavaDockerContainer = await createContainer(JAVA_IMAGE, ['/bin/sh', '-c', runCommand]);

    // starting container
    await JavaDockerContainer.start();

    console.log('Started the docker continer');

    const loggerStream = await JavaDockerContainer.logs({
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
    await JavaDockerContainer.remove();
}

export default runJavaContainer;
