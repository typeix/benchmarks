Forked from Fastify

# Benchmarks
* __Machine:__ AMD-3975wx 32c/64t
* __Docker:__ linux x64 | 4 vCPU | 4GB RAM
* __Node:__ `node:26` // lts
* __Method:__ `autocannon -c 100 -d 40 -p 10 localhost:3000` (two rounds; one to warm-up, one to measure)

## 2026 - node:26 LTS
All frameworks ware clustered and using 4 vCPU with 4BG of ram in docker environment.

|                          | Version    | Router | Requests/s | Latency | Throughput/Mb |
| :--                      |:----------:| --:    |:----------:|:-------:|:-------------:|
| @typeix/router           | 9.1.0-rc.3 | ✓      |   342010   |  2.30   |     47.88     |
| @typeix/resty            | 9.1.0-rc.3 | ✓      |   340966   |  2.34   |     47.73     |
| express                  | ^5.3.0     | ✓      |   316216   |  2.57   |     59.13     |
| fastify                  | ^5.12.8    | ✓      |   298990   |  2.81   |     56.21     |
| @nestjs/platform-fastify | ^12.6.3    | ✓      |   289224   |  3.09   |     54.37     |
| @nestjs/platform-express | ^12.6.3    | ✓      |   271776   |  3.28   |     68.49     |


# Test Run
```shell
docker build . -t typeix/benchmarks
docker run --cpus=4 --volume=$(pwd)/results:/usr/src/app/results typeix/benchmarks
```
