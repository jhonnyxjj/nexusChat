import { createApp } from './app';
import { createServer } from 'http';
import { env } from '@/core';
import { logger } from '@/utils/logger';
import { connectDatabase, disconnectDatabase } from './core/orm';

export const main = async () => {
    try {
        await connectDatabase();

        const app = createApp();
        const server = createServer(app);
        
        const port = env.AUTH_SERVICE_PORT;

        server.listen(port, () => {
            logger.info({ port }, "auth service is running on port");

            const shutdown = () => {
                logger.info("Shutting down auth service");

                Promise.all([
                    disconnectDatabase(),
                ])
                    .catch((err: unknown) => {
                        logger.error({ error: err }, "Error during shutdown");
                    })
                    .finally(() => {
                        process.exit(0);
                    });
            };

            process.on("SIGINT", shutdown);
            process.on("SIGTERM", shutdown);
        });

    } catch (err) {
        logger.error({ error: err }, "Failed to start auth service");
        console.error("Failed to start auth service:", err);
        process.exit(1);
    }
}
void main();