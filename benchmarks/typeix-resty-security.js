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
const resty_security_1 = require("@typeix/resty-security");
const cluster_1 = require("./cluster");
class UserDto {
    id;
    name;
}
class CreateUserDto {
    name;
}
class ProductDto {
    id;
    name;
}
class OrderDto {
    id;
    userId;
}
let RootController = class RootController {
    hello() {
        return { hello: "world" };
    }
};
__decorate([
    (0, resty_1.GET)(),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], RootController.prototype, "hello", null);
RootController = __decorate([
    (0, resty_1.Controller)({ path: "/" })
], RootController);
let HealthController = class HealthController {
    health() {
        return { status: "ok" };
    }
};
__decorate([
    (0, resty_1.GET)(),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], HealthController.prototype, "health", null);
HealthController = __decorate([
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
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], UsersController.prototype, "list", null);
__decorate([
    (0, resty_1.POST)(),
    (0, resty_security_1.Guard)("inGrant('USER')"),
    __param(0, (0, resty_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [CreateUserDto]),
    __metadata("design:returntype", void 0)
], UsersController.prototype, "create", null);
__decorate([
    (0, resty_1.GET)("/<id>"),
    (0, resty_security_1.Guard)("inGrant('USER')"),
    __param(0, (0, resty_1.PathParam)("id")),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], UsersController.prototype, "get", null);
__decorate([
    (0, resty_1.PUT)("/<id>"),
    (0, resty_security_1.Guard)("inGrant('USER')"),
    __param(0, (0, resty_1.PathParam)("id")),
    __param(1, (0, resty_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, CreateUserDto]),
    __metadata("design:returntype", void 0)
], UsersController.prototype, "replace", null);
__decorate([
    (0, resty_1.PATCH)("/<id>"),
    (0, resty_security_1.Guard)("inGrant('USER')"),
    __param(0, (0, resty_1.PathParam)("id")),
    __param(1, (0, resty_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, CreateUserDto]),
    __metadata("design:returntype", void 0)
], UsersController.prototype, "patch", null);
__decorate([
    (0, resty_1.DELETE)("/<id>"),
    (0, resty_security_1.Guard)("inGrant('USER')"),
    __param(0, (0, resty_1.PathParam)("id")),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], UsersController.prototype, "remove", null);
UsersController = __decorate([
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
    __param(0, (0, resty_security_1.CurrentIdentity)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", void 0)
], MeController.prototype, "me", null);
MeController = __decorate([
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
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], ProductsController.prototype, "list", null);
__decorate([
    (0, resty_1.GET)("/<id>"),
    __param(0, (0, resty_1.PathParam)("id")),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], ProductsController.prototype, "get", null);
__decorate([
    (0, resty_1.POST)(),
    __param(0, (0, resty_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [ProductDto]),
    __metadata("design:returntype", void 0)
], ProductsController.prototype, "create", null);
ProductsController = __decorate([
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
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], OrdersController.prototype, "list", null);
__decorate([
    (0, resty_1.POST)(),
    __param(0, (0, resty_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [OrderDto]),
    __metadata("design:returntype", void 0)
], OrdersController.prototype, "create", null);
OrdersController = __decorate([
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
    (0, resty_security_1.SecurityConfiguration)({
        authenticator,
        guards: guards => guards
            .match("/", "allow()")
            .match("/health", "allow()")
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
    server.listen(3000);
}
(0, cluster_1.clusterNode)(bootstrap);
//# sourceMappingURL=typeix-resty-security.js.map