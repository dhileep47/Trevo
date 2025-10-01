import { clerkMiddleware } from "@clerk/nextjs/server";

const publicPaths = ["/", "/sign-in", "/sign-up"];
const ignoredPaths = ["/api/webhook"];

const middleware = clerkMiddleware({
  beforeAuth: (req) => {
    const url = new URL(req.url);
    if (
      publicPaths.includes(url.pathname) ||
      ignoredPaths.includes(url.pathname)
    ) {
      return new Response(null, { status: 200 });
    }
    return null;
  },
});

export default middleware;

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};
