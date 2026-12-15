import {
  Body, CanActivate, Controller, Delete, ExecutionContext, Get, Injectable, Module, Param, Patch,
  Post, Put, SetMetadata, UseGuards
} from "@nestjs/common";
import {NestFactory, Reflector} from "@nestjs/core";
import {FastifyAdapter, NestFastifyApplication} from "@nestjs/platform-fastify";
import {AuthGuard, PassportStrategy} from "@nestjs/passport";
import {JwtModule} from "@nestjs/jwt";
import {ExtractJwt, Strategy} from "passport-jwt";
import {clusterNode} from "./cluster";

const JWT_SECRET = process.env.JWT_SECRET ?? "benchmark-jwt-secret";

class UserDto {
  id!: string;
  name!: string;
}

class CreateUserDto {
  name!: string;
}

class ProductDto {
  id!: string;
  name!: string;
}

class OrderDto {
  id!: string;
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

@Controller()
class RootController {
  @Get()
  helloWorld(): any {
    return {hello: "world"};
  }
}

@Controller("health")
class HealthController {
  @Get()
  health(): any {
    return {status: "ok"};
  }
}

@UseGuards(AuthGuard("jwt"), RolesGuard)
@Controller("users")
class UsersController {
  @Get()
  @Roles("ROLE_USER")
  list(): Array<UserDto> {
    return [{id: "u-1", name: "Ada"}];
  }

  @Post()
  @Roles("ROLE_USER")
  create(@Body() user: CreateUserDto): UserDto {
    return {id: "u-1", name: user?.name ?? "Ada"};
  }

  @Get(":id")
  @Roles("ROLE_USER")
  get(@Param("id") id: string): UserDto {
    return {id, name: "Ada"};
  }

  @Put(":id")
  @Roles("ROLE_USER")
  replace(@Param("id") id: string, @Body() user: CreateUserDto): UserDto {
    return {id, name: user?.name ?? "Ada"};
  }

  @Patch(":id")
  @Roles("ROLE_USER")
  patch(@Param("id") id: string, @Body() user: CreateUserDto): UserDto {
    return {id, name: user?.name ?? "Ada"};
  }

  @Delete(":id")
  @Roles("ROLE_USER")
  remove(@Param("id") id: string): any {
    return {id, deleted: true};
  }
}

@UseGuards(AuthGuard("jwt"))
@Controller("me")
class MeController {
  @Get()
  me(): any {
    return {name: "bench"};
  }
}

@UseGuards(AuthGuard("jwt"))
@Controller("products")
class ProductsController {
  @Get()
  list(): Array<ProductDto> {
    return [{id: "p-1", name: "Keyboard"}];
  }

  @Get(":id")
  get(@Param("id") id: string): ProductDto {
    return {id, name: "Keyboard"};
  }

  @Post()
  create(@Body() product: ProductDto): ProductDto {
    return product ?? {id: "p-1", name: "Keyboard"};
  }
}

@UseGuards(AuthGuard("jwt"))
@Controller("orders")
class OrdersController {
  @Get()
  list(): Array<OrderDto> {
    return [{id: "o-1", userId: "u-1"}];
  }

  @Post()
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
  const app = await NestFactory.create<NestFastifyApplication>(
    AppModule,
    new FastifyAdapter(),
  );
  await app.listen(3000);
}

clusterNode(bootstrap);
