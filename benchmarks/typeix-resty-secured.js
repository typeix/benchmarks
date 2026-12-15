"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
const http_1 = require("http");
const resty_1 = require("@typeix/resty");
const resty_swagger_1 = require("@typeix/resty-swagger");
const resty_security_1 = require("@typeix/resty-security");
const cluster_1 = require("./cluster");
class UserDto {
    id;
    name;
}
__decorate([
    (0, resty_swagger_1.ApiProperty)({ example: "u-1" }),
    __metadata("design:type", String)
], UserDto.prototype, "id", void 0);
__decorate([
    (0, resty_swagger_1.ApiProperty)({ example: "Ada" }),
    __metadata("design:type", String)
], UserDto.prototype, "name", void 0);
class CreateUserDto {
    name;
}
__decorate([
    (0, resty_swagger_1.ApiProperty)({ example: "Ada" }),
    __metadata("design:type", String)
], CreateUserDto.prototype, "name", void 0);
class ProductDto {
    id;
    name;
}
__decorate([
    (0, resty_swagger_1.ApiProperty)({ example: "p-1" }),
    __metadata("design:type", String)
], ProductDto.prototype, "id", void 0);
__decorate([
    (0, resty_swagger_1.ApiProperty)({ example: "Keyboard" }),
    __metadata("design:type", String)
], ProductDto.prototype, "name", void 0);
class OrderDto {
    id;
    userId;
}
__decorate([
    (0, resty_swagger_1.ApiProperty)({ example: "o-1" }),
    __metadata("design:type", String)
], OrderDto.prototype, "id", void 0);
__decorate([
    (0, resty_swagger_1.ApiProperty)({ example: "u-1" }),
    __metadata("design:type", String)
], OrderDto.prototype, "userId", void 0);
let RootController = class RootController {
    hello() {
        return { hello: "world" };
    }
};
__decorate([
    (0, resty_1.GET)(),
    (0, resty_swagger_1.ApiOperation)({ summary: "Hello world" }),
    (0, resty_swagger_1.ApiResponse)({ status: 200, description: "Hello payload" }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], RootController.prototype, "hello", null);
RootController = __decorate([
    (0, resty_swagger_1.ApiTags)("root"),
    (0, resty_1.Controller)({ path: "/" })
], RootController);
let HealthController = class HealthController {
    health() {
        return { status: "ok" };
    }
};
__decorate([
    (0, resty_1.GET)(),
    (0, resty_swagger_1.ApiOperation)({ summary: "Health check" }),
    (0, resty_swagger_1.ApiResponse)({ status: 200, description: "Service is healthy" }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], HealthController.prototype, "health", null);
HealthController = __decorate([
    (0, resty_swagger_1.ApiTags)("health"),
    (0, resty_1.Controller)({ path: "/health" })
], HealthController);
let UsersController = class UsersController {
    list() {
        return [{ id: "u-1", name: "Ada" }];
    }
    create(user) {
        return { id: "u-1", name: user?.name ?? "Ada" };
    }
    get(id) {
        return { id, name: "Ada" };
    }
    replace(id, user) {
        return { id, name: user?.name ?? "Ada" };
    }
    patch(id, user) {
        return { id, name: user?.name ?? "Ada" };
    }
    remove(id) {
        return { id, deleted: true };
    }
};
__decorate([
    (0, resty_1.GET)(),
    (0, resty_security_1.Guard)("inGrant('USER')"),
    (0, resty_swagger_1.ApiBearerAuth)(),
    (0, resty_swagger_1.ApiOperation)({ summary: "List users" }),
    (0, resty_swagger_1.ApiQuery)({ name: "page", required: false, type: Number, example: 1 }),
    (0, resty_swagger_1.ApiQuery)({ name: "limit", required: false, type: Number, example: 20 }),
    (0, resty_swagger_1.ApiResponse)({ status: 200, type: UserDto, isArray: true }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], UsersController.prototype, "list", null);
__decorate([
    (0, resty_1.POST)(),
    (0, resty_security_1.Guard)("inGrant('USER')"),
    (0, resty_swagger_1.ApiBearerAuth)(),
    (0, resty_swagger_1.ApiOperation)({ summary: "Create a user" }),
    (0, resty_swagger_1.ApiBody)({ type: CreateUserDto }),
    (0, resty_swagger_1.ApiResponse)({ status: 201, type: UserDto }),
    __param(0, (0, resty_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [CreateUserDto]),
    __metadata("design:returntype", void 0)
], UsersController.prototype, "create", null);
__decorate([
    (0, resty_1.GET)("/<id>"),
    (0, resty_security_1.Guard)("inGrant('USER')"),
    (0, resty_swagger_1.ApiBearerAuth)(),
    (0, resty_swagger_1.ApiOperation)({ summary: "Get a user" }),
    (0, resty_swagger_1.ApiParam)({ name: "id", example: "u-1" }),
    (0, resty_swagger_1.ApiResponse)({ status: 200, type: UserDto }),
    (0, resty_swagger_1.ApiResponse)({ status: 404, description: "User not found" }),
    __param(0, (0, resty_1.PathParam)("id")),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], UsersController.prototype, "get", null);
__decorate([
    (0, resty_1.PUT)("/<id>"),
    (0, resty_security_1.Guard)("inGrant('USER')"),
    (0, resty_swagger_1.ApiBearerAuth)(),
    (0, resty_swagger_1.ApiOperation)({ summary: "Replace a user" }),
    (0, resty_swagger_1.ApiParam)({ name: "id", example: "u-1" }),
    (0, resty_swagger_1.ApiBody)({ type: CreateUserDto }),
    (0, resty_swagger_1.ApiResponse)({ status: 200, type: UserDto }),
    __param(0, (0, resty_1.PathParam)("id")),
    __param(1, (0, resty_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, CreateUserDto]),
    __metadata("design:returntype", void 0)
], UsersController.prototype, "replace", null);
__decorate([
    (0, resty_1.PATCH)("/<id>"),
    (0, resty_security_1.Guard)("inGrant('USER')"),
    (0, resty_swagger_1.ApiBearerAuth)(),
    (0, resty_swagger_1.ApiOperation)({ summary: "Patch a user" }),
    (0, resty_swagger_1.ApiParam)({ name: "id", example: "u-1" }),
    (0, resty_swagger_1.ApiBody)({ type: CreateUserDto }),
    (0, resty_swagger_1.ApiResponse)({ status: 200, type: UserDto }),
    __param(0, (0, resty_1.PathParam)("id")),
    __param(1, (0, resty_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, CreateUserDto]),
    __metadata("design:returntype", void 0)
], UsersController.prototype, "patch", null);
__decorate([
    (0, resty_1.DELETE)("/<id>"),
    (0, resty_security_1.Guard)("inGrant('USER')"),
    (0, resty_swagger_1.ApiBearerAuth)(),
    (0, resty_swagger_1.ApiOperation)({ summary: "Delete a user" }),
    (0, resty_swagger_1.ApiParam)({ name: "id", example: "u-1" }),
    (0, resty_swagger_1.ApiResponse)({ status: 204, description: "User deleted" }),
    __param(0, (0, resty_1.PathParam)("id")),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], UsersController.prototype, "remove", null);
UsersController = __decorate([
    (0, resty_swagger_1.ApiTags)("users"),
    (0, resty_1.Controller)({ path: "/users" })
], UsersController);
let MeController = class MeController {
    me(who) {
        return { name: who.name };
    }
};
__decorate([
    (0, resty_1.GET)(),
    (0, resty_security_1.Guard)("identified()"),
    (0, resty_swagger_1.ApiBearerAuth)(),
    (0, resty_swagger_1.ApiOperation)({ summary: "Current identity" }),
    (0, resty_swagger_1.ApiResponse)({ status: 200, description: "Current identity name" }),
    __param(0, (0, resty_security_1.CurrentIdentity)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", void 0)
], MeController.prototype, "me", null);
MeController = __decorate([
    (0, resty_swagger_1.ApiTags)("me"),
    (0, resty_1.Controller)({ path: "/me" })
], MeController);
let ProductsController = class ProductsController {
    list() {
        return [{ id: "p-1", name: "Keyboard" }];
    }
    get(id) {
        return { id, name: "Keyboard" };
    }
    create(product) {
        return product ?? { id: "p-1", name: "Keyboard" };
    }
};
__decorate([
    (0, resty_1.GET)(),
    (0, resty_swagger_1.ApiOperation)({ summary: "List products" }),
    (0, resty_swagger_1.ApiResponse)({ status: 200, type: ProductDto, isArray: true }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], ProductsController.prototype, "list", null);
__decorate([
    (0, resty_1.GET)("/<id>"),
    (0, resty_swagger_1.ApiOperation)({ summary: "Get a product" }),
    (0, resty_swagger_1.ApiParam)({ name: "id", example: "p-1" }),
    (0, resty_swagger_1.ApiResponse)({ status: 200, type: ProductDto }),
    __param(0, (0, resty_1.PathParam)("id")),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], ProductsController.prototype, "get", null);
__decorate([
    (0, resty_1.POST)(),
    (0, resty_swagger_1.ApiBearerAuth)(),
    (0, resty_swagger_1.ApiOperation)({ summary: "Create a product" }),
    (0, resty_swagger_1.ApiBody)({ type: ProductDto }),
    (0, resty_swagger_1.ApiResponse)({ status: 201, type: ProductDto }),
    __param(0, (0, resty_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [ProductDto]),
    __metadata("design:returntype", void 0)
], ProductsController.prototype, "create", null);
ProductsController = __decorate([
    (0, resty_swagger_1.ApiTags)("products"),
    (0, resty_1.Controller)({ path: "/products" })
], ProductsController);
let OrdersController = class OrdersController {
    list() {
        return [{ id: "o-1", userId: "u-1" }];
    }
    create(order) {
        return order ?? { id: "o-1", userId: "u-1" };
    }
};
__decorate([
    (0, resty_1.GET)(),
    (0, resty_swagger_1.ApiOperation)({ summary: "List orders" }),
    (0, resty_swagger_1.ApiResponse)({ status: 200, type: OrderDto, isArray: true }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], OrdersController.prototype, "list", null);
__decorate([
    (0, resty_1.POST)(),
    (0, resty_swagger_1.ApiBearerAuth)(),
    (0, resty_swagger_1.ApiOperation)({ summary: "Create an order" }),
    (0, resty_swagger_1.ApiBody)({ type: OrderDto }),
    (0, resty_swagger_1.ApiResponse)({ status: 201, type: OrderDto }),
    __param(0, (0, resty_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [OrderDto]),
    __metadata("design:returntype", void 0)
], OrdersController.prototype, "create", null);
OrdersController = __decorate([
    (0, resty_swagger_1.ApiTags)("orders"),
    (0, resty_1.Controller)({ path: "/orders" })
], OrdersController);
const API_TOKEN = process.env.API_TOKEN ?? "benchmark-api-token";
const authenticator = {
    provide: resty_security_1.DefaultAuthenticator,
    useFactory: () => new resty_security_1.DefaultAuthenticator()
        .add(new resty_security_1.TokenChecker(token => token === API_TOKEN
        ? (0, resty_security_1.identityOf)({ name: "bench", grants: ["ROLE_USER", "users:read", "users:write"] })
        : null))
};
let ApplicationModule = class ApplicationModule {
};
ApplicationModule = __decorate([
    (0, resty_swagger_1.SwaggerConfiguration)({
        path: "/docs",
        info: { title: "Typeix resty benchmark API", version: "1.0.0" },
        securitySchemes: { bearer: { type: "http", scheme: "bearer", bearerFormat: "JWT" } }
    }),
    (0, resty_security_1.SecurityConfiguration)({
        authenticator,
        guards: guards => guards
            .match("/", "allow()")
            .match("/health", "allow()")
            .match("/docs/**", "allow()")
            .anyRequest("identified()")
    }),
    (0, resty_1.RootModule)({
        imports: [],
        shared_providers: [
            {
                provide: resty_1.Logger,
                useFactory: () => new resty_1.Logger({
                    options: {
                        level: "info"
                    }
                })
            },
            resty_1.Router
        ],
        providers: [],
        controllers: [
            RootController,
            HealthController,
            UsersController,
            MeController,
            ProductsController,
            OrdersController
        ]
    })
], ApplicationModule);
async function bootstrap() {
    const server = (0, http_1.createServer)();
    await (0, resty_1.pipeServer)(server, ApplicationModule);
    await (0, resty_swagger_1.pipeSwagger)(server, ApplicationModule);
    server.listen(3000);
}
(0, cluster_1.clusterNode)(bootstrap);
//# sourceMappingURL=typeix-resty-secured.js.map