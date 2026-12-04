"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.clusterNode = clusterNode;
const node_os_1 = require("node:os");
const node_cluster_1 = __importDefault(require("node:cluster"));
const numCPUs = (0, node_os_1.availableParallelism)();
function clusterNode(callback, enabled = true) {
    if (node_cluster_1.default.isPrimary && enabled) {
        console.log(`Primary ${process.pid} is running`);
        for (let i = 0; i < numCPUs; i++) {
            node_cluster_1.default.fork();
        }
        node_cluster_1.default.on('exit', (worker, code, signal) => {
            console.log(`worker ${worker.process.pid} died`);
        });
    }
    else {
        callback();
        console.log(`Worker ${process.pid} started`);
    }
}
//# sourceMappingURL=cluster.js.map