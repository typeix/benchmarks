import {OpenAPIHono, createRoute, z} from "@hono/zod-openapi";
import {swaggerUI} from "@hono/swagger-ui";
import {jwt} from "hono/jwt";
import type {MiddlewareHandler} from "hono";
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

const UserSchema = z.object({
  id: z.string().openapi({example: "u-1"}),
  name: z.string().openapi({example: "Ada"})
}).openapi("User");

const CreateUserSchema = z.object({
  name: z.string().openapi({example: "Ada"})
}).openapi("CreateUser");

const ProductSchema = z.object({
  id: z.string().openapi({example: "p-1"}),
  name: z.string().openapi({example: "Keyboard"})
}).openapi("Product");

const OrderSchema = z.object({
  id: z.string().openapi({example: "o-1"}),
  userId: z.string().openapi({example: "u-1"})
}).openapi("Order");

const IdParamSchema = z.object({
  id: z.string().openapi({param: {name: "id", in: "path"}, example: "u-1"})
});

const ProductIdParamSchema = z.object({
  id: z.string().openapi({param: {name: "id", in: "path"}, example: "p-1"})
});

const jsonContent = <T extends z.ZodTypeAny>(schema: T) => ({
  content: {"application/json": {schema}}
});

const jsonArrayContent = <T extends z.ZodTypeAny>(schema: T) => ({
  content: {"application/json": {schema: z.array(schema)}}
});

clusterNode(() => {
  const app = new OpenAPIHono();
  app.openAPIRegistry.registerComponent("securitySchemes", "bearerAuth", {
    type: "http",
    scheme: "bearer",
    bearerFormat: "JWT"
  });

  app.openapi(createRoute({
    method: "get",
    path: "/",
    tags: ["root"],
    summary: "Hello world",
    responses: {
      200: {
        description: "Hello payload",
        content: {"application/json": {schema: z.object({hello: z.string()})}}
      }
    }
  }), c => c.json({hello: "world"}, 200));

  app.openapi(createRoute({
    method: "get",
    path: "/health",
    tags: ["health"],
    summary: "Health check",
    responses: {
      200: {
        description: "Service is healthy",
        content: {"application/json": {schema: z.object({status: z.string()})}}
      }
    }
  }), c => c.json({status: "ok"}, 200));

  app.openapi(createRoute({
    method: "get",
    path: "/users",
    tags: ["users"],
    summary: "List users",
    security: [{bearerAuth: []}],
    middleware: [authenticate, userGrant],
    responses: {
      200: {description: "Users", ...jsonArrayContent(UserSchema)}
    }
  }), c => c.json([{id: "u-1", name: "Ada"}], 200));

  app.openapi(createRoute({
    method: "post",
    path: "/users",
    tags: ["users"],
    summary: "Create a user",
    security: [{bearerAuth: []}],
    middleware: [authenticate, userGrant],
    request: {
      body: {
        required: false,
        content: {"application/json": {schema: CreateUserSchema}}
      }
    },
    responses: {
      200: {description: "Created user", ...jsonContent(UserSchema)}
    }
  }), async c => {
    const user = await c.req.json().catch(() => undefined) as {name?: string} | undefined;
    return c.json({id: "u-1", name: user?.name ?? "Ada"}, 200);
  });

  app.openapi(createRoute({
    method: "get",
    path: "/users/{id}",
    tags: ["users"],
    summary: "Get a user",
    security: [{bearerAuth: []}],
    middleware: [authenticate, userGrant],
    request: {params: IdParamSchema},
    responses: {
      200: {description: "User", ...jsonContent(UserSchema)},
      404: {description: "User not found"}
    }
  }), c => c.json({id: c.req.param("id"), name: "Ada"}, 200));

  app.openapi(createRoute({
    method: "put",
    path: "/users/{id}",
    tags: ["users"],
    summary: "Replace a user",
    security: [{bearerAuth: []}],
    middleware: [authenticate, userGrant],
    request: {
      params: IdParamSchema,
      body: {
        required: false,
        content: {"application/json": {schema: CreateUserSchema}}
      }
    },
    responses: {
      200: {description: "User", ...jsonContent(UserSchema)}
    }
  }), async c => {
    const user = await c.req.json().catch(() => undefined) as {name?: string} | undefined;
    return c.json({id: c.req.param("id"), name: user?.name ?? "Ada"}, 200);
  });

  app.openapi(createRoute({
    method: "patch",
    path: "/users/{id}",
    tags: ["users"],
    summary: "Patch a user",
    security: [{bearerAuth: []}],
    middleware: [authenticate, userGrant],
    request: {
      params: IdParamSchema,
      body: {
        required: false,
        content: {"application/json": {schema: CreateUserSchema}}
      }
    },
    responses: {
      200: {description: "User", ...jsonContent(UserSchema)}
    }
  }), async c => {
    const user = await c.req.json().catch(() => undefined) as {name?: string} | undefined;
    return c.json({id: c.req.param("id"), name: user?.name ?? "Ada"}, 200);
  });

  app.openapi(createRoute({
    method: "delete",
    path: "/users/{id}",
    tags: ["users"],
    summary: "Delete a user",
    security: [{bearerAuth: []}],
    middleware: [authenticate, userGrant],
    request: {params: IdParamSchema},
    responses: {
      200: {
        description: "User deleted",
        content: {"application/json": {schema: z.object({id: z.string(), deleted: z.boolean()})}}
      }
    }
  }), c => c.json({id: c.req.param("id"), deleted: true}, 200));

  app.openapi(createRoute({
    method: "get",
    path: "/me",
    tags: ["me"],
    summary: "Current identity",
    security: [{bearerAuth: []}],
    middleware: [authenticate],
    responses: {
      200: {
        description: "Current identity name",
        content: {"application/json": {schema: z.object({name: z.string()})}}
      }
    }
  }), c => {
    const payload = c.get("jwtPayload") as {sub?: string} | undefined;
    return c.json({name: payload?.sub ?? "bench"}, 200);
  });

  app.openapi(createRoute({
    method: "get",
    path: "/products",
    tags: ["products"],
    summary: "List products",
    security: [{bearerAuth: []}],
    middleware: [authenticate],
    responses: {
      200: {description: "Products", ...jsonArrayContent(ProductSchema)}
    }
  }), c => c.json([{id: "p-1", name: "Keyboard"}], 200));

  app.openapi(createRoute({
    method: "get",
    path: "/products/{id}",
    tags: ["products"],
    summary: "Get a product",
    security: [{bearerAuth: []}],
    middleware: [authenticate],
    request: {params: ProductIdParamSchema},
    responses: {
      200: {description: "Product", ...jsonContent(ProductSchema)}
    }
  }), c => c.json({id: c.req.param("id"), name: "Keyboard"}, 200));

  app.openapi(createRoute({
    method: "post",
    path: "/products",
    tags: ["products"],
    summary: "Create a product",
    security: [{bearerAuth: []}],
    middleware: [authenticate],
    request: {
      body: {
        required: false,
        content: {"application/json": {schema: ProductSchema}}
      }
    },
    responses: {
      200: {description: "Product", ...jsonContent(ProductSchema)}
    }
  }), async c => {
    const product = await c.req.json().catch(() => undefined) as {id?: string; name?: string} | undefined;
    return c.json({id: product?.id ?? "p-1", name: product?.name ?? "Keyboard"}, 200);
  });

  app.openapi(createRoute({
    method: "get",
    path: "/orders",
    tags: ["orders"],
    summary: "List orders",
    security: [{bearerAuth: []}],
    middleware: [authenticate],
    responses: {
      200: {description: "Orders", ...jsonArrayContent(OrderSchema)}
    }
  }), c => c.json([{id: "o-1", userId: "u-1"}], 200));

  app.openapi(createRoute({
    method: "post",
    path: "/orders",
    tags: ["orders"],
    summary: "Create an order",
    security: [{bearerAuth: []}],
    middleware: [authenticate],
    request: {
      body: {
        required: false,
        content: {"application/json": {schema: OrderSchema}}
      }
    },
    responses: {
      200: {description: "Order", ...jsonContent(OrderSchema)}
    }
  }), async c => {
    const order = await c.req.json().catch(() => undefined) as {id?: string; userId?: string} | undefined;
    return c.json({id: order?.id ?? "o-1", userId: order?.userId ?? "u-1"}, 200);
  });

  app.doc("/doc", {
    openapi: "3.0.0",
    info: {title: "Hono benchmark API", version: "1.0.0"}
  });
  app.get("/docs", swaggerUI({url: "/doc"}));

  serve({
    fetch: app.fetch,
    port: 3000
  });
});
