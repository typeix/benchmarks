Forked from Fastify

# Benchmarks
* __Machine:__ M4 MAX / Top Chip / 128GB
* __Docker:__ node:26 | 4 vCPU | 4GB RAM
* __Node:__ `node:26` // lts
* __Method:__ `autocannon -c 100 -d 40 -p 10 localhost:3000` (two rounds; one to warm-up, one to measure)

## 2026 - node:26 LTS
All frameworks ware clustered and using 4 vCPU with 4BG of ram in docker environment.

|                          | Version    | Router | Requests/s | Latency | Throughput/Mb |
| :--                      |:----------:| --:    |:----------:|:-------:|:-------------:|
| @typeix/router           | 9.1.0-rc.3 | ✓      |   331226   |  2.41   |     46.37     |
| @typeix/resty            | 9.1.0-rc.3 | ✓      |   325062   |  2.42   |     45.51     |
| express                  | ^5.3.0     | ✓      |   304806   |  2.80   |     57.00     |
| fastify                  | ^5.12.8    | ✓      |   295456   |  3.07   |     55.55     |
| @nestjs/platform-fastify | ^12.6.3    | ✓      |   295050   |  2.82   |     55.47     |
| @nestjs/platform-express | ^12.6.3    | ✓      |   260218   |  3.45   |     65.58     |


# Test Run
```shell
docker build . -t typeix/benchmarks
docker run --cpus=4 --volume=$(pwd)/results:/usr/src/app/results typeix/benchmarks
```
