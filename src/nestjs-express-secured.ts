import {
  Body, CanActivate, Controller, Delete, ExecutionContext, Get, Injectable, Module, Param, Patch,
  Post, Put, SetMetadata, UseGuards
} from "@nestjs/common";
import {NestFactory, Reflector} from "@nestjs/core";
import {AuthGuard, PassportStrategy} from "@nestjs/passport";
import {JwtModule} from "@nestjs/jwt";
import {ExtractJwt, Strategy} from "passport-jwt";
import {
  ApiBearerAuth, ApiBody, ApiOperation, ApiParam, ApiProperty, ApiQuery, ApiResponse, ApiTags,
  DocumentBuilder, SwaggerModule
} from "@nestjs/swagger";
import {clusterNode} from "./cluster";

const JWT_SECRET = process.env.JWT_SECRET ?? "benchmark-jwt-secret";

class UserDto {
  @ApiProperty({example: "u-1"})
  id!: string;

  @ApiProperty({example: "Ada"})
  name!: string;
}

class CreateUserDto {
  @ApiProperty({example: "Ada"})
  name!: string;
}

class ProductDto {
  @ApiProperty({example: "p-1"})
  id!: string;

  @ApiProperty({example: "Keyboard"})
  name!: string;
}

class OrderDto {
  @ApiProperty({example: "o-1"})
  id!: string;

  @ApiProperty({example: "u-1"})
  userId!: string;
}

@Injectable()
class JwtStrategy extends PassportStrategy(Strategy) {
  constructor() {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: JWT_SECRET
    });
  }

  validate(payload: {sub: string; grants?: Array<string>}) {
    return {name: payload.sub, grants: payload.grants ?? []};
  }
}

@Injectable()
class RolesGuard implements CanActivate {
  constructor(private readonly reflector: Reflector) {
  }

  canActivate(context: ExecutionContext): boolean {
    const roles = this.reflector.get<Array<string>>("roles", context.getHandler());
    if (!roles || roles.length === 0) {
      return true;
    }
    const request = context.switchToHttp().getRequest();
    const grants: Array<string> = request.user?.grants ?? [];
    return roles.some(role => grants.includes(role));
  }
}

const Roles = (...roles: Array<string>) => SetMetadata("roles", roles);

@ApiTags("root")
@Controller()
class RootController {
  @Get()
  @ApiOperation({summary: "Hello world"})
  @ApiResponse({status: 200, description: "Hello payload"})
  helloWorld(): any {
    return {hello: "world"};
  }
}

@ApiTags("health")
@Controller("health")
class HealthController {
  @Get()
  @ApiOperation({summary: "Health check"})
  @ApiResponse({status: 200, description: "Service is healthy"})
  health(): any {
    return {status: "ok"};
  }
}

@ApiTags("users")
@UseGuards(AuthGuard("jwt"), RolesGuard)
@Controller("users")
class UsersController {
  @Get()
  @Roles("ROLE_USER")
  @ApiBearerAuth()
  @ApiOperation({summary: "List users"})
  @ApiQuery({name: "page", required: false, type: Number, example: 1})
  @ApiQuery({name: "limit", required: false, type: Number, example: 20})
  @ApiResponse({status: 200, type: UserDto, isArray: true})
  list(): Array<UserDto> {
    return [{id: "u-1", name: "Ada"}];
  }

  @Post()
  @Roles("ROLE_USER")
  @ApiBearerAuth()
  @ApiOperation({summary: "Create a user"})
  @ApiBody({type: CreateUserDto})
  @ApiResponse({status: 201, type: UserDto})
  create(@Body() user: CreateUserDto): UserDto {
    return {id: "u-1", name: user?.name ?? "Ada"};
  }

  @Get(":id")
  @Roles("ROLE_USER")
  @ApiBearerAuth()
  @ApiOperation({summary: "Get a user"})
  @ApiParam({name: "id", example: "u-1"})
  @ApiResponse({status: 200, type: UserDto})
  @ApiResponse({status: 404, description: "User not found"})
  get(@Param("id") id: string): UserDto {
    return {id, name: "Ada"};
  }

  @Put(":id")
  @Roles("ROLE_USER")
  @ApiBearerAuth()
  @ApiOperation({summary: "Replace a user"})
  @ApiParam({name: "id", example: "u-1"})
  @ApiBody({type: CreateUserDto})
  @ApiResponse({status: 200, type: UserDto})
  replace(@Param("id") id: string, @Body() user: CreateUserDto): UserDto {
    return {id, name: user?.name ?? "Ada"};
  }

  @Patch(":id")
  @Roles("ROLE_USER")
  @ApiBearerAuth()
  @ApiOperation({summary: "Patch a user"})
  @ApiParam({name: "id", example: "u-1"})
  @ApiBody({type: CreateUserDto})
  @ApiResponse({status: 200, type: UserDto})
  patch(@Param("id") id: string, @Body() user: CreateUserDto): UserDto {
    return {id, name: user?.name ?? "Ada"};
  }

  @Delete(":id")
  @Roles("ROLE_USER")
  @ApiBearerAuth()
  @ApiOperation({summary: "Delete a user"})
  @ApiParam({name: "id", example: "u-1"})
  @ApiResponse({status: 204, description: "User deleted"})
  remove(@Param("id") id: string): any {
    return {id, deleted: true};
  }
}

@ApiTags("me")
@UseGuards(AuthGuard("jwt"))
@Controller("me")
class MeController {
  @Get()
  @ApiBearerAuth()
  @ApiOperation({summary: "Current identity"})
  @ApiResponse({status: 200, description: "Current identity name"})
  me(): any {
    return {name: "bench"};
  }
}

@ApiTags("products")
@UseGuards(AuthGuard("jwt"))
@Controller("products")
class ProductsController {
  @Get()
  @ApiOperation({summary: "List products"})
  @ApiResponse({status: 200, type: ProductDto, isArray: true})
  list(): Array<ProductDto> {
    return [{id: "p-1", name: "Keyboard"}];
  }

  @Get(":id")
  @ApiOperation({summary: "Get a product"})
  @ApiParam({name: "id", example: "p-1"})
  @ApiResponse({status: 200, type: ProductDto})
  get(@Param("id") id: string): ProductDto {
    return {id, name: "Keyboard"};
  }

  @Post()
  @ApiBearerAuth()
  @ApiOperation({summary: "Create a product"})
  @ApiBody({type: ProductDto})
  @ApiResponse({status: 201, type: ProductDto})
  create(@Body() product: ProductDto): ProductDto {
    return product ?? {id: "p-1", name: "Keyboard"};
  }
}

@ApiTags("orders")
@UseGuards(AuthGuard("jwt"))
@Controller("orders")
class OrdersController {
  @Get()
  @ApiOperation({summary: "List orders"})
  @ApiResponse({status: 200, type: OrderDto, isArray: true})
  list(): Array<OrderDto> {
    return [{id: "o-1", userId: "u-1"}];
  }

  @Post()
  @ApiBearerAuth()
  @ApiOperation({summary: "Create an order"})
  @ApiBody({type: OrderDto})
  @ApiResponse({status: 201, type: OrderDto})
  create(@Body() order: OrderDto): OrderDto {
    return order ?? {id: "o-1", userId: "u-1"};
  }
}

@Module({
  imports: [
    JwtModule.register({secret: JWT_SECRET})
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
export class AppModule {
}

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  const config = new DocumentBuilder()
    .setTitle("NestJS benchmark API")
    .setVersion("1.0.0")
    .addBearerAuth()
    .build();
  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup("docs", app, document);
  await app.listen(3000);
}

clusterNode(bootstrap);
