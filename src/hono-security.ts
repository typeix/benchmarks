import {Hono, type MiddlewareHandler} from "hono";
import {jwt} from "hono/jwt";
import {serve} from "@hono/node-server";
import {clusterNode} from "./cluster";

const JWT_SECRET = process.env.JWT_SECRET ?? "benchmark-jwt-secret";

const authenticate = jwt({secret: JWT_SECRET, alg: "HS256"});

const requireGrant = (grant: string): MiddlewareHandler => async (c, next) => {
  const payload = c.get("jwtPayload") as {grants?: Array<string>} | undefined;
  const grants = payload?.grants ?? [];
  if (!grants.includes(grant)) {
    return c.json({message: "Forbidden"}, 403);
  }
  await next();
};

const userGrant = requireGrant("ROLE_USER");

interface CreateUserDto {
  name?: string;
}

interface ProductDto {
  id?: string;
  name?: string;
}

interface OrderDto {
  id?: string;
  userId?: string;
}

clusterNode(() => {
  const app = new Hono();

  app.get("/", c => c.json({hello: "world"}));
  app.get("/health", c => c.json({status: "ok"}));

  app.get("/users", authenticate, userGrant, c => c.json([{id: "u-1", name: "Ada"}]));
  app.post("/users", authenticate, userGrant, async c => {
    const user = await c.req.json().catch(() => undefined) as CreateUserDto | undefined;
    return c.json({id: "u-1", name: user?.name ?? "Ada"});
  });
  app.get("/users/:id", authenticate, userGrant, c => c.json({id: c.req.param("id"), name: "Ada"}));
  app.put("/users/:id", authenticate, userGrant, async c => {
    const user = await c.req.json().catch(() => undefined) as CreateUserDto | undefined;
    return c.json({id: c.req.param("id"), name: user?.name ?? "Ada"});
  });
  app.patch("/users/:id", authenticate, userGrant, async c => {
    const user = await c.req.json().catch(() => undefined) as CreateUserDto | undefined;
    return c.json({id: c.req.param("id"), name: user?.name ?? "Ada"});
  });
  app.delete("/users/:id", authenticate, userGrant, c => c.json({id: c.req.param("id"), deleted: true}));

  app.get("/me", authenticate, c => {
    const payload = c.get("jwtPayload") as {sub?: string} | undefined;
    return c.json({name: payload?.sub ?? "bench"});
  });

  app.get("/products", authenticate, c => c.json([{id: "p-1", name: "Keyboard"}]));
  app.get("/products/:id", authenticate, c => c.json({id: c.req.param("id"), name: "Keyboard"}));
  app.post("/products", authenticate, async c => {
    const product = await c.req.json().catch(() => undefined) as ProductDto | undefined;
    return c.json(product ?? {id: "p-1", name: "Keyboard"});
  });

  app.get("/orders", authenticate, c => c.json([{id: "o-1", userId: "u-1"}]));
  app.post("/orders", authenticate, async c => {
    const order = await c.req.json().catch(() => undefined) as OrderDto | undefined;
    return c.json(order ?? {id: "o-1", userId: "u-1"});
  });

  serve({
    fetch: app.fetch,
    port: 3000
  });
});
