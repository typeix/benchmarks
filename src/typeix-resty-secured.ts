import {createServer} from "http";
import {
  pipeServer, Controller, GET, POST, PUT, PATCH, DELETE, Body, PathParam, RootModule, Logger, Router
} from "@typeix/resty";
import {
  ApiBearerAuth, ApiBody, ApiOperation, ApiParam, ApiProperty, ApiQuery, ApiResponse, ApiTags,
  SwaggerConfiguration, pipeSwagger
} from "@typeix/resty-swagger";
import {
  CurrentIdentity, DefaultAuthenticator, Guard, Identity, SecurityConfiguration, TokenChecker, identityOf
} from "@typeix/resty-security";
import {clusterNode} from "./cluster";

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

@ApiTags("root")
@Controller({path: "/"})
class RootController {
  @GET()
  @ApiOperation({summary: "Hello world"})
  @ApiResponse({status: 200, description: "Hello payload"})
  hello() {
    return {hello: "world"};
  }
}

@ApiTags("health")
@Controller({path: "/health"})
class HealthController {
  @GET()
  @ApiOperation({summary: "Health check"})
  @ApiResponse({status: 200, description: "Service is healthy"})
  health() {
    return {status: "ok"};
  }
}

@ApiTags("users")
@Controller({path: "/users"})
class UsersController {
  @GET()
  @Guard("inGrant('USER')")
  @ApiBearerAuth()
  @ApiOperation({summary: "List users"})
  @ApiQuery({name: "page", required: false, type: Number, example: 1})
  @ApiQuery({name: "limit", required: false, type: Number, example: 20})
  @ApiResponse({status: 200, type: UserDto, isArray: true})
  list() {
    return [{id: "u-1", name: "Ada"}];
  }

  @POST()
  @Guard("inGrant('USER')")
  @ApiBearerAuth()
  @ApiOperation({summary: "Create a user"})
  @ApiBody({type: CreateUserDto})
  @ApiResponse({status: 201, type: UserDto})
  create(@Body() user: CreateUserDto) {
    return {id: "u-1", name: user?.name ?? "Ada"};
  }

  @GET("/<id>")
  @Guard("inGrant('USER')")
  @ApiBearerAuth()
  @ApiOperation({summary: "Get a user"})
  @ApiParam({name: "id", example: "u-1"})
  @ApiResponse({status: 200, type: UserDto})
  @ApiResponse({status: 404, description: "User not found"})
  get(@PathParam("id") id: string) {
    return {id, name: "Ada"};
  }

  @PUT("/<id>")
  @Guard("inGrant('USER')")
  @ApiBearerAuth()
  @ApiOperation({summary: "Replace a user"})
  @ApiParam({name: "id", example: "u-1"})
  @ApiBody({type: CreateUserDto})
  @ApiResponse({status: 200, type: UserDto})
  replace(@PathParam("id") id: string, @Body() user: CreateUserDto) {
    return {id, name: user?.name ?? "Ada"};
  }

  @PATCH("/<id>")
  @Guard("inGrant('USER')")
  @ApiBearerAuth()
  @ApiOperation({summary: "Patch a user"})
  @ApiParam({name: "id", example: "u-1"})
  @ApiBody({type: CreateUserDto})
  @ApiResponse({status: 200, type: UserDto})
  patch(@PathParam("id") id: string, @Body() user: CreateUserDto) {
    return {id, name: user?.name ?? "Ada"};
  }

  @DELETE("/<id>")
  @Guard("inGrant('USER')")
  @ApiBearerAuth()
  @ApiOperation({summary: "Delete a user"})
  @ApiParam({name: "id", example: "u-1"})
  @ApiResponse({status: 204, description: "User deleted"})
  remove(@PathParam("id") id: string) {
    return {id, deleted: true};
  }
}

@ApiTags("me")
@Controller({path: "/me"})
class MeController {
  @GET()
  @Guard("identified()")
  @ApiBearerAuth()
  @ApiOperation({summary: "Current identity"})
  @ApiResponse({status: 200, description: "Current identity name"})
  me(@CurrentIdentity() who: Identity) {
    return {name: who.name};
  }
}

@ApiTags("products")
@Controller({path: "/products"})
class ProductsController {
  @GET()
  @ApiOperation({summary: "List products"})
  @ApiResponse({status: 200, type: ProductDto, isArray: true})
  list() {
    return [{id: "p-1", name: "Keyboard"}];
  }

  @GET("/<id>")
  @ApiOperation({summary: "Get a product"})
  @ApiParam({name: "id", example: "p-1"})
  @ApiResponse({status: 200, type: ProductDto})
  get(@PathParam("id") id: string) {
    return {id, name: "Keyboard"};
  }

  @POST()
  @ApiBearerAuth()
  @ApiOperation({summary: "Create a product"})
  @ApiBody({type: ProductDto})
  @ApiResponse({status: 201, type: ProductDto})
  create(@Body() product: ProductDto) {
    return product ?? {id: "p-1", name: "Keyboard"};
  }
}

@ApiTags("orders")
@Controller({path: "/orders"})
class OrdersController {
  @GET()
  @ApiOperation({summary: "List orders"})
  @ApiResponse({status: 200, type: OrderDto, isArray: true})
  list() {
    return [{id: "o-1", userId: "u-1"}];
  }

  @POST()
  @ApiBearerAuth()
  @ApiOperation({summary: "Create an order"})
  @ApiBody({type: OrderDto})
  @ApiResponse({status: 201, type: OrderDto})
  create(@Body() order: OrderDto) {
    return order ?? {id: "o-1", userId: "u-1"};
  }
}

const API_TOKEN = process.env.API_TOKEN ?? "benchmark-api-token";

const authenticator = {
  provide: DefaultAuthenticator,
  useFactory: () => new DefaultAuthenticator()
    .add(new TokenChecker(token =>
      token === API_TOKEN
        ? identityOf({name: "bench", grants: ["ROLE_USER", "users:read", "users:write"]})
        : null
    ))
};

// DEFINE MODULE
@SwaggerConfiguration({
  path: "/docs",
  info: {title: "Typeix resty benchmark API", version: "1.0.0"},
  securitySchemes: {bearer: {type: "http", scheme: "bearer", bearerFormat: "JWT"}}
})
@SecurityConfiguration({
  authenticator,
  guards: guards => guards
    .match("/", "allow()")
    .match("/health", "allow()")
    .match("/docs/**", "allow()")
    .anyRequest("identified()")
})
@RootModule({
  imports: [],
  shared_providers: [
    {
      provide: Logger,
      useFactory: () => new Logger({
        options: {
          level: "info"
        }
      })
    },
    Router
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
class ApplicationModule {
}

// START SERVER
async function bootstrap() {
  const server = createServer();
  await pipeServer(server, ApplicationModule);
  await pipeSwagger(server, ApplicationModule);
  server.listen(3000);
}

clusterNode(bootstrap);
