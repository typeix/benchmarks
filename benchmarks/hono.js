"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const hono_1 = require("hono");
const node_server_1 = require("@hono/node-server");
const cluster_1 = require("./cluster");
(0, cluster_1.clusterNode)(() => {
    const app = new hono_1.Hono();
    app.get("/", c => c.json({ hello: "world" }));
    (0, node_server_1.serve)({
        fetch: app.fetch,
        port: 3000
    });
});
//# sourceMappingURL=hono.js.map