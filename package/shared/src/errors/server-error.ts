export class ServerError extends Error {
    constructor(
        public readonly statusCode: number,
        name: string,
        message: string,
        public readonly details?: Record<string, unknown>,
    ) {
        super(message);
        this.statusCode;
        this.name;
    }
}

