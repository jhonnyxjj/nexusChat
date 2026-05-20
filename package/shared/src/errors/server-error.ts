export class ServerError extends Error {
    constructor(
        public readonly statusCode: number,
        message: string,
        public readonly details?: Record<string, unknown>,
    ) {
        super(message);
        this.name = this.constructor.name;
    }
}