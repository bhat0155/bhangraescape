// apps/web/bhangraescape/app/api/dev/jwt/route.ts
import { NextResponse, NextRequest } from "next/server";
import { getRawAuthToken, isSecureRequest } from "@/lib/auth";

export async function GET(req: NextRequest) {
    // Debug endpoint that returns the raw session token and request headers.
    // Never expose it in production.
    if (process.env.NODE_ENV === "production") {
        return NextResponse.json({ error: "Not found" }, { status: 404 });
    }

    // 1. Convert Headers to a plain object
    const headersObject: Record<string, string> = {};
    for (const [key, value] of req.headers.entries()) {
        headersObject[key] = value;
    }
    
    // 2. Attempt to retrieve the token (still necessary for full context)
    const token = await getRawAuthToken(req);
    const secureCookie = isSecureRequest(req);

    // 3. Return the headers and the token result directly in the response
    return NextResponse.json({ 
        status: token ? "SUCCESS: Token Found" : "FAILURE: Token is null",
        token: token,
        secureCookie,
        // Crucially, show all headers received by the function
        receivedHeaders: headersObject 
    });
}
