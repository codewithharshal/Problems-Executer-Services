import CodeExecutorStrategy, { ExecutionResponse } from '../types/CodeExecutorStrategy.js';
import { JAVA_IMAGE } from '../utils/constants.js';
import createContainer from './containerFactory.js';
import decodeDockerStream from './dockerHelper.js';
import pullImage from './pullImage.js';

class JavaExecutor implements CodeExecutorStrategy {
    async execute(
        code: string,
        inputTestCase: string,
        outputCase: string
    ): Promise<ExecutionResponse> {
        const rawLogBuffer: Buffer[] = [];

        await pullImage(JAVA_IMAGE);

        console.log('Initialising a new java docker container');
        console.log(code, inputTestCase, outputCase);
        console.log(`Code received is \n ${code.replace(/'/g, `'\\"`)}`);
        const runCommand = `echo '${code.replace(/'/g, `'\\"`)}' > Main.java && javac Main.java && echo '${inputTestCase.replace(/'/g, `'\\"`)} | java Main'`;

        console.log(runCommand);

        const JavaDockerContainer = await createContainer(JAVA_IMAGE, [
            '/bin/sh',
            '-c',
            runCommand,
        ]);

        await JavaDockerContainer.start();
        console.log('Started the docket container');

        const loggerStream = await JavaDockerContainer.logs({
            stdout: true,
            stderr: true,
            timestamps: false,
            follow: true, // whether the logs are streamed or returned as a string
        });

        // Attach events on the stream objects to start and stop reading
        loggerStream.on('data', (chunk) => {
            rawLogBuffer.push(chunk);
        });

        try {
            const codeResponse: string = await this.fetchDecodedStream(loggerStream, rawLogBuffer);
            if (codeResponse.trim() === outputCase.trim()) {
                return { output: codeResponse, status: 'SUCCESS' };
            }
        } catch (error) {
            console.log('Error occurred', error);
            if (error === 'TLE') {
                await JavaDockerContainer.kill();
            }
            return { output: error as string, status: 'ERROR' };
        } finally {
            await JavaDockerContainer.remove();
        }
    }

    fetchDecodedStream(
        loggerStream: NodeJS.ReadableStream,
        rawLogBuffer: Buffer[]
    ): Promise<string> {
        // TODO: May be moved to the docker helper util
        return new Promise((res, rej) => {
            const timeout = setTimeout(() => {
                console.log('Timer Called');
                rej('TLE');
            }, 2000);
            loggerStream.on('end', () => {
                clearTimeout(timeout);
                console.log(rawLogBuffer);
                const completeBuffer = Buffer.concat(rawLogBuffer);
                const decodedStream = decodeDockerStream(completeBuffer);
                console.log(decodedStream);
                console.log(decodedStream.stdout);
                if (decodedStream.stderr) {
                    rej(decodedStream.stderr);
                } else {
                    res(decodedStream.stdout);
                }
            });
        });
    }
}

export default JavaExecutor;
