"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const zod_openapi_1 = require("@hono/zod-openapi");
const swagger_ui_1 = require("@hono/swagger-ui");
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
const UserSchema = zod_openapi_1.z.object({
    id: zod_openapi_1.z.string().openapi({ example: "u-1" }),
    name: zod_openapi_1.z.string().openapi({ example: "Ada" })
}).openapi("User");
const CreateUserSchema = zod_openapi_1.z.object({
    name: zod_openapi_1.z.string().openapi({ example: "Ada" })
}).openapi("CreateUser");
const ProductSchema = zod_openapi_1.z.object({
    id: zod_openapi_1.z.string().openapi({ example: "p-1" }),
    name: zod_openapi_1.z.string().openapi({ example: "Keyboard" })
}).openapi("Product");
const OrderSchema = zod_openapi_1.z.object({
    id: zod_openapi_1.z.string().openapi({ example: "o-1" }),
    userId: zod_openapi_1.z.string().openapi({ example: "u-1" })
}).openapi("Order");
const IdParamSchema = zod_openapi_1.z.object({
    id: zod_openapi_1.z.string().openapi({ param: { name: "id", in: "path" }, example: "u-1" })
});
const ProductIdParamSchema = zod_openapi_1.z.object({
    id: zod_openapi_1.z.string().openapi({ param: { name: "id", in: "path" }, example: "p-1" })
});
const jsonContent = (schema) => ({
    content: { "application/json": { schema } }
});
const jsonArrayContent = (schema) => ({
    content: { "application/json": { schema: zod_openapi_1.z.array(schema) } }
});
(0, cluster_1.clusterNode)(() => {
    const app = new zod_openapi_1.OpenAPIHono();
    app.openAPIRegistry.registerComponent("securitySchemes", "bearerAuth", {
        type: "http",
        scheme: "bearer",
        bearerFormat: "JWT"
    });
    app.openapi((0, zod_openapi_1.createRoute)({
        method: "get",
        path: "/",
        tags: ["root"],
        summary: "Hello world",
        responses: {
            200: {
                description: "Hello payload",
                content: { "application/json": { schema: zod_openapi_1.z.object({ hello: zod_openapi_1.z.string() }) } }
            }
        }
    }), c => c.json({ hello: "world" }, 200));
    app.openapi((0, zod_openapi_1.createRoute)({
        method: "get",
        path: "/health",
        tags: ["health"],
        summary: "Health check",
        responses: {
            200: {
                description: "Service is healthy",
                content: { "application/json": { schema: zod_openapi_1.z.object({ status: zod_openapi_1.z.string() }) } }
            }
        }
    }), c => c.json({ status: "ok" }, 200));
    app.openapi((0, zod_openapi_1.createRoute)({
        method: "get",
        path: "/users",
        tags: ["users"],
        summary: "List users",
        security: [{ bearerAuth: [] }],
        middleware: [authenticate, userGrant],
        responses: {
            200: { description: "Users", ...jsonArrayContent(UserSchema) }
        }
    }), c => c.json([{ id: "u-1", name: "Ada" }], 200));
    app.openapi((0, zod_openapi_1.createRoute)({
        method: "post",
        path: "/users",
        tags: ["users"],
        summary: "Create a user",
        security: [{ bearerAuth: [] }],
        middleware: [authenticate, userGrant],
        request: {
            body: {
                required: false,
                content: { "application/json": { schema: CreateUserSchema } }
            }
        },
        responses: {
            200: { description: "Created user", ...jsonContent(UserSchema) }
        }
    }), async (c) => {
        const user = await c.req.json().catch(() => undefined);
        return c.json({ id: "u-1", name: user?.name ?? "Ada" }, 200);
    });
    app.openapi((0, zod_openapi_1.createRoute)({
        method: "get",
        path: "/users/{id}",
        tags: ["users"],
        summary: "Get a user",
        security: [{ bearerAuth: [] }],
        middleware: [authenticate, userGrant],
        request: { params: IdParamSchema },
        responses: {
            200: { description: "User", ...jsonContent(UserSchema) },
            404: { description: "User not found" }
        }
    }), c => c.json({ id: c.req.param("id"), name: "Ada" }, 200));
    app.openapi((0, zod_openapi_1.createRoute)({
        method: "put",
        path: "/users/{id}",
        tags: ["users"],
        summary: "Replace a user",
        security: [{ bearerAuth: [] }],
        middleware: [authenticate, userGrant],
        request: {
            params: IdParamSchema,
            body: {
                required: false,
                content: { "application/json": { schema: CreateUserSchema } }
            }
        },
        responses: {
            200: { description: "User", ...jsonContent(UserSchema) }
        }
    }), async (c) => {
        const user = await c.req.json().catch(() => undefined);
        return c.json({ id: c.req.param("id"), name: user?.name ?? "Ada" }, 200);
    });
    app.openapi((0, zod_openapi_1.createRoute)({
        method: "patch",
        path: "/users/{id}",
        tags: ["users"],
        summary: "Patch a user",
        security: [{ bearerAuth: [] }],
        middleware: [authenticate, userGrant],
        request: {
            params: IdParamSchema,
            body: {
                required: false,
                content: { "application/json": { schema: CreateUserSchema } }
            }
        },
        responses: {
            200: { description: "User", ...jsonContent(UserSchema) }
        }
    }), async (c) => {
        const user = await c.req.json().catch(() => undefined);
        return c.json({ id: c.req.param("id"), name: user?.name ?? "Ada" }, 200);
    });
    app.openapi((0, zod_openapi_1.createRoute)({
        method: "delete",
        path: "/users/{id}",
        tags: ["users"],
        summary: "Delete a user",
        security: [{ bearerAuth: [] }],
        middleware: [authenticate, userGrant],
        request: { params: IdParamSchema },
        responses: {
            200: {
                description: "User deleted",
                content: { "application/json": { schema: zod_openapi_1.z.object({ id: zod_openapi_1.z.string(), deleted: zod_openapi_1.z.boolean() }) } }
            }
        }
    }), c => c.json({ id: c.req.param("id"), deleted: true }, 200));
    app.openapi((0, zod_openapi_1.createRoute)({
        method: "get",
        path: "/me",
        tags: ["me"],
        summary: "Current identity",
        security: [{ bearerAuth: [] }],
        middleware: [authenticate],
        responses: {
            200: {
                description: "Current identity name",
                content: { "application/json": { schema: zod_openapi_1.z.object({ name: zod_openapi_1.z.string() }) } }
            }
        }
    }), c => {
        const payload = c.get("jwtPayload");
        return c.json({ name: payload?.sub ?? "bench" }, 200);
    });
    app.openapi((0, zod_openapi_1.createRoute)({
        method: "get",
        path: "/products",
        tags: ["products"],
        summary: "List products",
        security: [{ bearerAuth: [] }],
        middleware: [authenticate],
        responses: {
            200: { description: "Products", ...jsonArrayContent(ProductSchema) }
        }
    }), c => c.json([{ id: "p-1", name: "Keyboard" }], 200));
    app.openapi((0, zod_openapi_1.createRoute)({
        method: "get",
        path: "/products/{id}",
        tags: ["products"],
        summary: "Get a product",
        security: [{ bearerAuth: [] }],
        middleware: [authenticate],
        request: { params: ProductIdParamSchema },
        responses: {
            200: { description: "Product", ...jsonContent(ProductSchema) }
        }
    }), c => c.json({ id: c.req.param("id"), name: "Keyboard" }, 200));
    app.openapi((0, zod_openapi_1.createRoute)({
        method: "post",
        path: "/products",
        tags: ["products"],
        summary: "Create a product",
        security: [{ bearerAuth: [] }],
        middleware: [authenticate],
        request: {
            body: {
                required: false,
                content: { "application/json": { schema: ProductSchema } }
            }
        },
        responses: {
            200: { description: "Product", ...jsonContent(ProductSchema) }
        }
    }), async (c) => {
        const product = await c.req.json().catch(() => undefined);
        return c.json({ id: product?.id ?? "p-1", name: product?.name ?? "Keyboard" }, 200);
    });
    app.openapi((0, zod_openapi_1.createRoute)({
        method: "get",
        path: "/orders",
        tags: ["orders"],
        summary: "List orders",
        security: [{ bearerAuth: [] }],
        middleware: [authenticate],
        responses: {
            200: { description: "Orders", ...jsonArrayContent(OrderSchema) }
        }
    }), c => c.json([{ id: "o-1", userId: "u-1" }], 200));
    app.openapi((0, zod_openapi_1.createRoute)({
        method: "post",
        path: "/orders",
        tags: ["orders"],
        summary: "Create an order",
        security: [{ bearerAuth: [] }],
        middleware: [authenticate],
        request: {
            body: {
                required: false,
                content: { "application/json": { schema: OrderSchema } }
            }
        },
        responses: {
            200: { description: "Order", ...jsonContent(OrderSchema) }
        }
    }), async (c) => {
        const order = await c.req.json().catch(() => undefined);
        return c.json({ id: order?.id ?? "o-1", userId: order?.userId ?? "u-1" }, 200);
    });
    app.doc("/doc", {
        openapi: "3.0.0",
        info: { title: "Hono benchmark API", version: "1.0.0" }
    });
    app.get("/docs", (0, swagger_ui_1.swaggerUI)({ url: "/doc" }));
    (0, node_server_1.serve)({
        fetch: app.fetch,
        port: 3000
    });
});
//# sourceMappingURL=hono-secured.js.map