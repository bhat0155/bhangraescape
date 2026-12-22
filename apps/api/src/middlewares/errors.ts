import type { ErrorRequestHandler}from "express";
import { ZodError } from "zod";

// this file is centralised error handling middleware for express
// zod validation errors will throw 422.
// can make custom errors as well

export const errorHandler: ErrorRequestHandler = (err,req,res,next)=>{
    if(err instanceof ZodError){
        return res.status(422).json({
            error: "Validation Error",
            details: err.flatten()
        })
    }

    const status = err.status || 500;
    // Do not leak internal error details (database or SDK messages) for unexpected 5xx errors in production.
    if (status >= 500 && process.env.NODE_ENV === "production") {
        console.error(err);
        return res.status(status).json({ error: "Internal Server Error" });
    }
    const payload: {error: string; stack?: string} = {
        error: err.message || "Internal Server Error"
    }
    // hides stack trace in production
    if (process.env.NODE_ENV !== "production") {
        payload.stack = (err as any)?.stack;
    }

    return res.status(status).json(payload);
    
}
