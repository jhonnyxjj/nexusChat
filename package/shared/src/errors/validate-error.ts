import { ServerError } from "./server-error";

export class ValidateError extends ServerError{
    constructor(message: string, details?: Record<string, unknown>) {
        super(422, message, details );
    }
}