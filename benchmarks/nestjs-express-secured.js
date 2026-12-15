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
exports.AppModule = void 0;
const common_1 = require("@nestjs/common");
const core_1 = require("@nestjs/core");
const passport_1 = require("@nestjs/passport");
const jwt_1 = require("@nestjs/jwt");
const passport_jwt_1 = require("passport-jwt");
const swagger_1 = require("@nestjs/swagger");
const cluster_1 = require("./cluster");
const JWT_SECRET = process.env.JWT_SECRET ?? "benchmark-jwt-secret";
class UserDto {
    id;
    name;
}
__decorate([
    (0, swagger_1.ApiProperty)({ example: "u-1" }),
    __metadata("design:type", String)
], UserDto.prototype, "id", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ example: "Ada" }),
    __metadata("design:type", String)
], UserDto.prototype, "name", void 0);
class CreateUserDto {
    name;
}
__decorate([
    (0, swagger_1.ApiProperty)({ example: "Ada" }),
    __metadata("design:type", String)
], CreateUserDto.prototype, "name", void 0);
class ProductDto {
    id;
    name;
}
__decorate([
    (0, swagger_1.ApiProperty)({ example: "p-1" }),
    __metadata("design:type", String)
], ProductDto.prototype, "id", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ example: "Keyboard" }),
    __metadata("design:type", String)
], ProductDto.prototype, "name", void 0);
class OrderDto {
    id;
    userId;
}
__decorate([
    (0, swagger_1.ApiProperty)({ example: "o-1" }),
    __metadata("design:type", String)
], OrderDto.prototype, "id", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ example: "u-1" }),
    __metadata("design:type", String)
], OrderDto.prototype, "userId", void 0);
let JwtStrategy = class JwtStrategy extends (0, passport_1.PassportStrategy)(passport_jwt_1.Strategy) {
    constructor() {
        super({
            jwtFromRequest: passport_jwt_1.ExtractJwt.fromAuthHeaderAsBearerToken(),
            ignoreExpiration: false,
            secretOrKey: JWT_SECRET
        });
    }
    validate(payload) {
        return { name: payload.sub, grants: payload.grants ?? [] };
    }
};
JwtStrategy = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [])
], JwtStrategy);
let RolesGuard = class RolesGuard {
    reflector;
    constructor(reflector) {
        this.reflector = reflector;
    }
    canActivate(context) {
        const roles = this.reflector.get("roles", context.getHandler());
        if (!roles || roles.length === 0) {
            return true;
        }
        const request = context.switchToHttp().getRequest();
        const grants = request.user?.grants ?? [];
        return roles.some(role => grants.includes(role));
    }
};
RolesGuard = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [core_1.Reflector])
], RolesGuard);
const Roles = (...roles) => (0, common_1.SetMetadata)("roles", roles);
let RootController = class RootController {
    helloWorld() {
        return { hello: "world" };
    }
};
__decorate([
    (0, common_1.Get)(),
    (0, swagger_1.ApiOperation)({ summary: "Hello world" }),
    (0, swagger_1.ApiResponse)({ status: 200, description: "Hello payload" }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Object)
], RootController.prototype, "helloWorld", null);
RootController = __decorate([
    (0, swagger_1.ApiTags)("root"),
    (0, common_1.Controller)()
], RootController);
let HealthController = class HealthController {
    health() {
        return { status: "ok" };
    }
};
__decorate([
    (0, common_1.Get)(),
    (0, swagger_1.ApiOperation)({ summary: "Health check" }),
    (0, swagger_1.ApiResponse)({ status: 200, description: "Service is healthy" }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Object)
], HealthController.prototype, "health", null);
HealthController = __decorate([
    (0, swagger_1.ApiTags)("health"),
    (0, common_1.Controller)("health")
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
    (0, common_1.Get)(),
    Roles("ROLE_USER"),
    (0, swagger_1.ApiBearerAuth)(),
    (0, swagger_1.ApiOperation)({ summary: "List users" }),
    (0, swagger_1.ApiQuery)({ name: "page", required: false, type: Number, example: 1 }),
    (0, swagger_1.ApiQuery)({ name: "limit", required: false, type: Number, example: 20 }),
    (0, swagger_1.ApiResponse)({ status: 200, type: UserDto, isArray: true }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Array)
], UsersController.prototype, "list", null);
__decorate([
    (0, common_1.Post)(),
    Roles("ROLE_USER"),
    (0, swagger_1.ApiBearerAuth)(),
    (0, swagger_1.ApiOperation)({ summary: "Create a user" }),
    (0, swagger_1.ApiBody)({ type: CreateUserDto }),
    (0, swagger_1.ApiResponse)({ status: 201, type: UserDto }),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [CreateUserDto]),
    __metadata("design:returntype", UserDto)
], UsersController.prototype, "create", null);
__decorate([
    (0, common_1.Get)(":id"),
    Roles("ROLE_USER"),
    (0, swagger_1.ApiBearerAuth)(),
    (0, swagger_1.ApiOperation)({ summary: "Get a user" }),
    (0, swagger_1.ApiParam)({ name: "id", example: "u-1" }),
    (0, swagger_1.ApiResponse)({ status: 200, type: UserDto }),
    (0, swagger_1.ApiResponse)({ status: 404, description: "User not found" }),
    __param(0, (0, common_1.Param)("id")),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", UserDto)
], UsersController.prototype, "get", null);
__decorate([
    (0, common_1.Put)(":id"),
    Roles("ROLE_USER"),
    (0, swagger_1.ApiBearerAuth)(),
    (0, swagger_1.ApiOperation)({ summary: "Replace a user" }),
    (0, swagger_1.ApiParam)({ name: "id", example: "u-1" }),
    (0, swagger_1.ApiBody)({ type: CreateUserDto }),
    (0, swagger_1.ApiResponse)({ status: 200, type: UserDto }),
    __param(0, (0, common_1.Param)("id")),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, CreateUserDto]),
    __metadata("design:returntype", UserDto)
], UsersController.prototype, "replace", null);
__decorate([
    (0, common_1.Patch)(":id"),
    Roles("ROLE_USER"),
    (0, swagger_1.ApiBearerAuth)(),
    (0, swagger_1.ApiOperation)({ summary: "Patch a user" }),
    (0, swagger_1.ApiParam)({ name: "id", example: "u-1" }),
    (0, swagger_1.ApiBody)({ type: CreateUserDto }),
    (0, swagger_1.ApiResponse)({ status: 200, type: UserDto }),
    __param(0, (0, common_1.Param)("id")),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, CreateUserDto]),
    __metadata("design:returntype", UserDto)
], UsersController.prototype, "patch", null);
__decorate([
    (0, common_1.Delete)(":id"),
    Roles("ROLE_USER"),
    (0, swagger_1.ApiBearerAuth)(),
    (0, swagger_1.ApiOperation)({ summary: "Delete a user" }),
    (0, swagger_1.ApiParam)({ name: "id", example: "u-1" }),
    (0, swagger_1.ApiResponse)({ status: 204, description: "User deleted" }),
    __param(0, (0, common_1.Param)("id")),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Object)
], UsersController.prototype, "remove", null);
UsersController = __decorate([
    (0, swagger_1.ApiTags)("users"),
    (0, common_1.UseGuards)((0, passport_1.AuthGuard)("jwt"), RolesGuard),
    (0, common_1.Controller)("users")
], UsersController);
let MeController = class MeController {
    me() {
        return { name: "bench" };
    }
};
__decorate([
    (0, common_1.Get)(),
    (0, swagger_1.ApiBearerAuth)(),
    (0, swagger_1.ApiOperation)({ summary: "Current identity" }),
    (0, swagger_1.ApiResponse)({ status: 200, description: "Current identity name" }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Object)
], MeController.prototype, "me", null);
MeController = __decorate([
    (0, swagger_1.ApiTags)("me"),
    (0, common_1.UseGuards)((0, passport_1.AuthGuard)("jwt")),
    (0, common_1.Controller)("me")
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
    (0, common_1.Get)(),
    (0, swagger_1.ApiOperation)({ summary: "List products" }),
    (0, swagger_1.ApiResponse)({ status: 200, type: ProductDto, isArray: true }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Array)
], ProductsController.prototype, "list", null);
__decorate([
    (0, common_1.Get)(":id"),
    (0, swagger_1.ApiOperation)({ summary: "Get a product" }),
    (0, swagger_1.ApiParam)({ name: "id", example: "p-1" }),
    (0, swagger_1.ApiResponse)({ status: 200, type: ProductDto }),
    __param(0, (0, common_1.Param)("id")),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", ProductDto)
], ProductsController.prototype, "get", null);
__decorate([
    (0, common_1.Post)(),
    (0, swagger_1.ApiBearerAuth)(),
    (0, swagger_1.ApiOperation)({ summary: "Create a product" }),
    (0, swagger_1.ApiBody)({ type: ProductDto }),
    (0, swagger_1.ApiResponse)({ status: 201, type: ProductDto }),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [ProductDto]),
    __metadata("design:returntype", ProductDto)
], ProductsController.prototype, "create", null);
ProductsController = __decorate([
    (0, swagger_1.ApiTags)("products"),
    (0, common_1.UseGuards)((0, passport_1.AuthGuard)("jwt")),
    (0, common_1.Controller)("products")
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
    (0, common_1.Get)(),
    (0, swagger_1.ApiOperation)({ summary: "List orders" }),
    (0, swagger_1.ApiResponse)({ status: 200, type: OrderDto, isArray: true }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Array)
], OrdersController.prototype, "list", null);
__decorate([
    (0, common_1.Post)(),
    (0, swagger_1.ApiBearerAuth)(),
    (0, swagger_1.ApiOperation)({ summary: "Create an order" }),
    (0, swagger_1.ApiBody)({ type: OrderDto }),
    (0, swagger_1.ApiResponse)({ status: 201, type: OrderDto }),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [OrderDto]),
    __metadata("design:returntype", OrderDto)
], OrdersController.prototype, "create", null);
OrdersController = __decorate([
    (0, swagger_1.ApiTags)("orders"),
    (0, common_1.UseGuards)((0, passport_1.AuthGuard)("jwt")),
    (0, common_1.Controller)("orders")
], OrdersController);
let AppModule = class AppModule {
};
exports.AppModule = AppModule;
exports.AppModule = AppModule = __decorate([
    (0, common_1.Module)({
        imports: [
            jwt_1.JwtModule.register({ secret: JWT_SECRET })
        ],
        controllers: [
            RootController,
            HealthController,
            UsersController,
            MeController,
            ProductsController,
            OrdersController
        ],
        providers: [
            JwtStrategy,
            RolesGuard
        ]
    })
], AppModule);
async function bootstrap() {
    const app = await core_1.NestFactory.create(AppModule);
    const config = new swagger_1.DocumentBuilder()
        .setTitle("NestJS benchmark API")
        .setVersion("1.0.0")
        .addBearerAuth()
        .build();
    const document = swagger_1.SwaggerModule.createDocument(app, config);
    swagger_1.SwaggerModule.setup("docs", app, document);
    await app.listen(3000);
}
(0, cluster_1.clusterNode)(bootstrap);
//# sourceMappingURL=nestjs-express-secured.js.map