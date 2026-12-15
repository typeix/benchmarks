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
| @typeix/router                                   | ^10.0.0    | ✓      |   341958.4 |  2.36   |     47.87     |
| @typeix/resty                                    | ^10.0.0    | ✓      |   337772.8 |  2.33   |     47.29     |
| @typeix/resty + security/swagger                 | ^10.0.0    | ✓      |   332896   |  2.35   |     46.61     |
| express                                          | ^5.3.0     | ✓      |   309548.8 |  2.62   |     57.88     |
| fastify                                          | ^5.12.9    | ✓      |   303251.2 |  2.84   |     57.01     |
| @nestjs/platform-fastify                         | ^12.7.0    | ✓      |   296126.41|  2.80   |     55.67     |
| @nestjs/platform-express                         | ^12.7.0    | ✓      |   199948.8 |  4.49   |     50.39     |
| @nestjs/platform-express + passport-jwt/swagger  | ^12.7.0    | ✓      |   192560   |  4.69   |     48.52     |


# Test Run
```shell
docker build . -t typeix/benchmarks
docker run --cpus=4 --volume=$(pwd)/results:/usr/src/app/results typeix/benchmarks
```
