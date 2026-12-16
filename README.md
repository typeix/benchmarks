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
| @typeix/router                                   | ^10.2.0    | ✓      | 318515.2 (309728–333216) | 2.50 (2.42–2.68) | 44.59 (43.36–46.65) |
| @typeix/resty                                    | ^10.2.0    | ✓      | 317024 (316704–337600) | 2.50 (2.43–2.53) | 44.38 (44.34–47.26) |
| express                                          | ^5.3.0     | ✓      | 294932.8 (293185.6–318131.2) | 3.01 (2.56–3.08) | 55.15 (54.82–59.49) |
| @nestjs/platform-fastify                         | ^12.7.0    | ✓      | 293816 (293299.2–294880) | 2.84 (2.83–2.86) | 55.24 (55.14–55.44) |
| fastify                                          | ^5.12.9    | ✓      | 283435.2 (278788.8–287518.41) | 3.18 (3.03–3.20) | 53.28 (52.41–54.05) |
| @typeix/resty + security                         | ^10.2.0    | ✓      | 178662.4 (175228.8–180067.2) | 5.12 (5.06–5.23) | 26.44 (25.93–26.65) |
| @typeix/resty + security/swagger                 | ^10.2.0    | ✓      | 173350.4 (172838.4–175222.4) | 5.30 (5.24–5.30) | 25.65 (25.58–25.93) |
| @nestjs/platform-express                         | ^12.7.0    | ✓      | 198672 (194697.6–201756.8) | 4.54 (4.45–4.65) | 50.06 (49.06–50.84) |
| @nestjs/platform-fastify + passport-jwt          | ^12.7.0    | ✓      | 111304 (110750.4–113950.4) | 8.49 (8.30–8.54) | 21.94 (21.82–22.46) |
| @nestjs/platform-express + passport-jwt          | ^12.7.0    | ✓      | 86380.8 (85771.2–87662.4) | 11.08 (10.93–11.16) | 22.55 (22.39–22.88) |
| @nestjs/platform-express + passport-jwt/swagger  | ^12.7.0    | ✓      | 84649.6 (84579.2–84947.2) | 11.32 (11.28–11.33) | 22.09 (22.07–22.17) |

Secured variants cycle through all 14 operations across 8 routes; plain variants measure `GET /`.


# Test Run
```shell
docker build . -t typeix/benchmarks
docker run --cpus=4 --memory=4g --volume=$(pwd)/results:/usr/src/app/results typeix/benchmarks
```
