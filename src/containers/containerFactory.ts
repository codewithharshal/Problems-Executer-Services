import Docker from 'dockerode';

async function createContainer(ImageName: string, cmdExecutable: string[]) {
    const docker = new Docker();

    const container = docker.createContainer({
        Image: ImageName,
        Cmd: cmdExecutable,
        AttachStdin: true,
        AttachStdout: true,
        AttachStderr: true,
        Tty: false,
        HostConfig: {
            Memory: 1024 * 1024 * 1024, //2GB
        },
        OpenStdin: true,
    });

    return container;
}

export default createContainer;
