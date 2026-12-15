import {createServer} from "http";
import {
  pipeServer, Controller, GET, POST, PUT, PATCH, DELETE, Body, PathParam, RootModule, Logger, Router
} from "@typeix/resty";
import {
  CurrentIdentity, DefaultAuthenticator, Guard, Identity, SecurityConfiguration, TokenChecker, identityOf
} from "@typeix/resty-security";
import {clusterNode} from "./cluster";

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

@Controller({path: "/"})
class RootController {
  @GET()
  hello() {
    return {hello: "world"};
  }
}

@Controller({path: "/health"})
class HealthController {
  @GET()
  health() {
    return {status: "ok"};
  }
}

@Controller({path: "/users"})
class UsersController {
  @GET()
  @Guard("inGrant('USER')")
  list() {
    return [{id: "u-1", name: "Ada"}];
  }

  @POST()
  @Guard("inGrant('USER')")
  create(@Body() user: CreateUserDto) {
    return {id: "u-1", name: user?.name ?? "Ada"};
  }

  @GET("/<id>")
  @Guard("inGrant('USER')")
  get(@PathParam("id") id: string) {
    return {id, name: "Ada"};
  }

  @PUT("/<id>")
  @Guard("inGrant('USER')")
  replace(@PathParam("id") id: string, @Body() user: CreateUserDto) {
    return {id, name: user?.name ?? "Ada"};
  }

  @PATCH("/<id>")
  @Guard("inGrant('USER')")
  patch(@PathParam("id") id: string, @Body() user: CreateUserDto) {
    return {id, name: user?.name ?? "Ada"};
  }

  @DELETE("/<id>")
  @Guard("inGrant('USER')")
  remove(@PathParam("id") id: string) {
    return {id, deleted: true};
  }
}

@Controller({path: "/me"})
class MeController {
  @GET()
  @Guard("identified()")
  me(@CurrentIdentity() who: Identity) {
    return {name: who.name};
  }
}

@Controller({path: "/products"})
class ProductsController {
  @GET()
  list() {
    return [{id: "p-1", name: "Keyboard"}];
  }

  @GET("/<id>")
  get(@PathParam("id") id: string) {
    return {id, name: "Keyboard"};
  }

  @POST()
  create(@Body() product: ProductDto) {
    return product ?? {id: "p-1", name: "Keyboard"};
  }
}

@Controller({path: "/orders"})
class OrdersController {
  @GET()
  list() {
    return [{id: "o-1", userId: "u-1"}];
  }

  @POST()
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
@SecurityConfiguration({
  authenticator,
  guards: guards => guards
    .match("/", "allow()")
    .match("/health", "allow()")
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
  server.listen(3000);
}

clusterNode(bootstrap);
