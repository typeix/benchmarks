"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const hono_1 = require("hono");
const jwt_1 = require("hono/jwt");
const node_server_1 = require("@hono/node-server");
const cluster_1 = require("./cluster");
const JWT_SECRET = process.env.JWT_SECRET ?? "benchmark-jwt-secret";
const authenticate = (0, jwt_1.jwt)({ secret: JWT_SECRET, alg: "HS256" });
const requireGrant = (grant) => async (c, next) => {
    const payload = c.get("jwtPayload");
    const grants = payload?.grants ?? [];
    if (!grants.includes(grant)) {
        return c.json({ message: "Forbidden" }, 403);
    }
    await next();
};
const userGrant = requireGrant("ROLE_USER");
(0, cluster_1.clusterNode)(() => {
    const app = new hono_1.Hono();
    app.get("/", c => c.json({ hello: "world" }));
    app.get("/health", c => c.json({ status: "ok" }));
    app.get("/users", authenticate, userGrant, c => c.json([{ id: "u-1", name: "Ada" }]));
    app.post("/users", authenticate, userGrant, async (c) => {
        const user = await c.req.json().catch(() => undefined);
        return c.json({ id: "u-1", name: user?.name ?? "Ada" });
    });
    app.get("/users/:id", authenticate, userGrant, c => c.json({ id: c.req.param("id"), name: "Ada" }));
    app.put("/users/:id", authenticate, userGrant, async (c) => {
        const user = await c.req.json().catch(() => undefined);
        return c.json({ id: c.req.param("id"), name: user?.name ?? "Ada" });
    });
    app.patch("/users/:id", authenticate, userGrant, async (c) => {
        const user = await c.req.json().catch(() => undefined);
        return c.json({ id: c.req.param("id"), name: user?.name ?? "Ada" });
    });
    app.delete("/users/:id", authenticate, userGrant, c => c.json({ id: c.req.param("id"), deleted: true }));
    app.get("/me", authenticate, c => {
        const payload = c.get("jwtPayload");
        return c.json({ name: payload?.sub ?? "bench" });
    });
    app.get("/products", authenticate, c => c.json([{ id: "p-1", name: "Keyboard" }]));
    app.get("/products/:id", authenticate, c => c.json({ id: c.req.param("id"), name: "Keyboard" }));
    app.post("/products", authenticate, async (c) => {
        const product = await c.req.json().catch(() => undefined);
        return c.json(product ?? { id: "p-1", name: "Keyboard" });
    });
    app.get("/orders", authenticate, c => c.json([{ id: "o-1", userId: "u-1" }]));
    app.post("/orders", authenticate, async (c) => {
        const order = await c.req.json().catch(() => undefined);
        return c.json(order ?? { id: "o-1", userId: "u-1" });
    });
    (0, node_server_1.serve)({
        fetch: app.fetch,
        port: 3000
    });
});
//# sourceMappingURL=hono-security.js.map