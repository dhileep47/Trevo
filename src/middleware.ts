import { clerkMiddleware } from "@clerk/nextjs/server";

const publicPaths = ["/", "/sign-in", "/sign-up"];
const ignoredPaths = ["/api/webhook"];

const middleware = clerkMiddleware();

export default middleware;

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};
