import { ServerError } from "./server-error";

export class ConflictError extends ServerError{
    constructor(message: string, details?: Record<string, unknown>) {
        super(409, message, details);
    }
}