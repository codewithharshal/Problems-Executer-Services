import ServerConfig from './serverConfig.js';

const redisConfig = {
    port: ServerConfig.REDIS_PORT,
    host: ServerConfig.REDIS_HOST,
    maxRetriesPerRequest: null,
};

export default redisConfig;
