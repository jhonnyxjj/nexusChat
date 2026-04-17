import { ServerError } from "./server-error";

export class validateError extends ServerError{
    constructor(message: string, details?: Record<string, unknown>) {
        super(422, "Validation Error", message);
    }
}