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
| @typeix/resty            | ^9.1.0     | ✓      |   363974   |  2.12   |     50.96     |
| @typeix/router           | ^9.1.0     | ✓      |   338867   |  2.30   |     47.44     |
| express                  | ^5.3.0     | ✓      |   331290   |  2.41   |     61.95     |
| @nestjs/platform-fastify | ^12.6.3    | ✓      |   330419   |  2.42   |     62.12     |
| fastify                  | ^5.12.8    | ✓      |   314003   |  2.74   |     59.03     |
| @nestjs/platform-express | ^12.6.3    | ✓      |   295770   |  3.01   |     74.53     |


# Test Run
```shell
docker build . -t typeix/benchmarks
docker run --cpus=4 --volume=$(pwd)/results:/usr/src/app/results typeix/benchmarks
```
