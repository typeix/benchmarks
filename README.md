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
| @typeix/router                                   | ^10.2.0    | ✓      | 352787.2 (334630.41–358598.4) | 2.17 (2.16–2.34) | 49.39 (46.85–50.20) |
| @typeix/resty                                    | ^10.2.0    | ✓      | 346425.6 (338508.8–354457.6) | 2.21 (2.19–2.25) | 48.50 (47.39–49.62) |
| express                                          | ^5.3.0     | ✓      | 310579.2 (288998.41–316966.41) | 2.67 (2.51–3.08) | 58.08 (54.05–59.28) |
| @nestjs/platform-fastify                         | ^12.7.0    | ✓      | 298649.6 (295059.2–304032) | 2.78 (2.71–2.82) | 56.14 (55.47–57.16) |
| hono                                             | ^5.0.3     | ✓      | 298022.41 (285665.6–302176) | 2.94 (2.82–3.18) | 51.26 (49.14–51.97) |
| fastify                                          | ^5.12.9    | ✓      | 288345.6 (283084.8–291796.8) | 3.16 (3.15–3.17) | 54.20 (53.22–54.85) |
| @nestjs/platform-express                         | ^12.7.0    | ✓      | 197081.6 (191657.6–197593.6) | 4.57 (4.56–4.72) | 49.66 (48.30–49.79) |
| @typeix/resty + security/swagger                 | ^10.2.0    | ✓      | 172083.2 (165897.6–175657.6) | 5.32 (5.22–5.54) | 25.47 (24.55–26.00) |
| @typeix/resty + security                         | ^10.2.0    | ✓      | 170732.8 (167437.6–176211.2) | 5.37 (5.21–5.48) | 25.27 (24.78–26.08) |
| @nestjs/platform-fastify + passport-jwt          | ^12.7.0    | ✓      | 110414.4 (107185.6–111456) | 8.57 (8.47–8.84) | 21.76 (21.12–21.96) |
| hono + jwt                                       | ^5.0.3     | ✓      | 87155.2 (86537.6–88150.4) | 10.98 (10.85–11.06) | 15.69 (15.58–15.87) |
| @nestjs/platform-express + passport-jwt          | ^12.7.0    | ✓      | 86025.6 (86024–86072) | 11.12 (11.12–11.13) | 22.45 (22.45–22.47) |
| @nestjs/platform-express + passport-jwt/swagger  | ^12.7.0    | ✓      | 85436.8 (85131.2–87643.2) | 11.22 (10.91–11.23) | 22.30 (22.22–22.88) |
| hono + jwt/swagger                               | ^5.0.3     | ✓      | 80920 (80342.4–82856) | 11.86 (11.57–11.95) | 14.57 (14.46–14.91) |

Secured variants cycle through all 14 operations across 8 routes; plain variants measure `GET /`.


# Test Run
```shell
docker build . -t typeix/benchmarks
docker run --cpus=4 --memory=4g --volume=$(pwd)/results:/usr/src/app/results typeix/benchmarks
```
