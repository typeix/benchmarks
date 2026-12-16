import {Hono} from "hono";
import {serve} from "@hono/node-server";
import {clusterNode} from "./cluster";

clusterNode(() => {
  const app = new Hono();
  app.get("/", c => c.json({hello: "world"}));
  serve({
    fetch: app.fetch,
    port: 3000
  });
});
