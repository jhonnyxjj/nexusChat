import type { NextFunction, Request, Response } from "express";
import { AnyZodObject, ZodError, ZodTypeAny } from "zod";
import { validateError } from "@/errors/validate-error";

type Schema = AnyZodObject | ZodTypeAny;
type ParamsRecord = Record<string, string>;
type QueryRecord = Record<string, unknown>;

export type RequestValidationSchemas = {
    body?: Schema;
    params?: Schema;
    query?: Schema;
}

const formatedError = (error: ZodError) =>
    error.errors.map((issue) => ({
        path: issue.path.join("."),
        message: issue.message,
    }));

export const validateRequest = (schemas: RequestValidationSchemas) => {
    return (req: Request, _res: Response, next: NextFunction) => {
        try {
            if (schemas.body) {
                const parsedBody = schemas.body.parse(req.body) as unknown;
                req.body = parsedBody;
            }

            if (schemas.params) {
                const parsedParams = schemas.params.parse(req.params) as ParamsRecord;
                req.params = parsedParams as Request["params"];
            }

            if (schemas.query) {
                const parsedQuery = schemas.query.parse(req.query) as QueryRecord;
                req.query = parsedQuery as Request["query"];
            }

            next();
        } catch (error) {
            if (error instanceof ZodError) {
                throw new validateError("Validation failed on request", {
                    issues: formatedError(error),
                });
            }

            next(error);
        }
    };
};