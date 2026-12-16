Forked from Fastify

# Benchmarks
* __Machine:__ M4 MAX / Top Chip / 128GB
* __Docker:__ node:26 | 4 vCPU | 4g RAM
* __Node:__ `node:26` // lts
* __Method:__ `autocannon -c 100 -d 40 -p 10 localhost:3000` (one warm-up round + 3 measured rounds; median and min–max reported)

## 2026 - node:26 LTS
All frameworks ware clustered and run in docker environment with the listed CPU and memory.

### 4 vCPU | 4GB RAM

|                          | Version    | Router | Requests/s | Latency | Throughput/Mb |
| :--                      |:----------:| --:    |:----------:|:-------:|:-------------:|
| @typeix/resty                                    | ^10.2.0    | ✓      | 372108.8 (350649.6–389587.2) | 2.11 (2.07–2.15) | 52.10 (49.09–54.54) |
| @typeix/router                                   | ^10.2.0    | ✓      | 352729.6 (344678.4–371532.8) | 2.20 (2.11–2.25) | 49.38 (48.25–52.01) |
| @nestjs/platform-fastify                         | ^12.7.0    | ✓      | 306272 (302041.6–307084.8) | 2.70 (2.69–2.73) | 57.58 (56.78–57.73) |
| express                                          | ^5.3.0     | ✓      | 306585.6 (296672–319206.41) | 2.73 (2.55–2.99) | 57.33 (55.47–59.69) |
| fastify                                          | ^5.12.9    | ✓      | 299059.2 (298156.8–303456) | 3.05 (2.77–3.08) | 56.23 (56.06–57.05) |
| @nestjs/platform-express                         | ^12.7.0    | ✓      | 213180.8 (206588.8–217776) | 4.17 (4.06–4.33) | 53.72 (52.06–54.88) |
| @typeix/resty + security                         | ^10.2.0    | ✓      | 188988.8 (188099.2–190070.4) | 4.81 (4.76–4.85) | 27.97 (27.84–28.13) |
| @typeix/resty + security/swagger                 | ^10.2.0    | ✓      | 183708.8 (170265.6–184217.6) | 5.02 (4.93–5.40) | 27.19 (25.20–27.26) |
| @nestjs/platform-fastify + passport-jwt          | ^12.7.0    | ✓      | 112214.4 (110310.4–113918.4) | 8.43 (8.30–8.58) | 22.11 (21.74–22.45) |
| @nestjs/platform-express + passport-jwt          | ^12.7.0    | ✓      | 91312 (91184–91444.8) | 10.46 (10.44–10.47) | 23.83 (23.80–23.87) |
| @nestjs/platform-express + passport-jwt/swagger  | ^12.7.0    | ✓      | 86347.2 (84676.8–88643.2) | 11.07 (10.79–11.31) | 22.54 (22.10–23.14) |

Secured variants cycle through all 14 operations across 8 routes; plain variants measure `GET /`.


# Test Run
```shell
docker build . -t typeix/benchmarks
docker run --cpus=4 --memory=4g --volume=$(pwd)/results:/usr/src/app/results typeix/benchmarks
```
