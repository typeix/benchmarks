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
| @typeix/router                                   | ^10.2.0    | ✓      | 315680 (310400–315884.8) | 2.59 (2.54–2.63) | 44.20 (43.46–44.22) |
| @typeix/resty                                    | ^10.2.0    | ✓      | 315001.6 (309088–316339.2) | 2.54 (2.54–2.64) | 44.10 (43.28–44.29) |
| express                                          | ^5.3.0     | ✓      | 298476.8 (292904–319430.41) | 2.87 (2.50–3.04) | 55.81 (54.77–59.73) |
| @nestjs/platform-fastify                         | ^12.7.0    | ✓      | 294022.41 (292838.41–294246.41) | 2.82 (2.81–2.83) | 55.28 (55.05–55.32) |
| fastify                                          | ^5.12.9    | ✓      | 281355.2 (279691.2–283737.6) | 3.19 (3.15–3.20) | 52.90 (52.58–53.34) |
| @typeix/resty + security                         | ^10.2.0    | ✓      | 228035.2 (227513.6–232963.2) | 3.90 (3.81–3.91) | 33.75 (33.67–34.48) |
| @typeix/resty + security/swagger                 | ^10.2.0    | ✓      | 220726.4 (220646.4–223852.8) | 4.04 (3.98–4.05) | 32.67 (32.65–33.13) |
| @nestjs/platform-express                         | ^12.7.0    | ✓      | 195324.8 (194726.4–198512) | 4.62 (4.55–4.65) | 49.23 (49.07–50.03) |
| @nestjs/platform-fastify + passport-jwt          | ^12.7.0    | ✓      | 110142.4 (108283.2–110979.2) | 8.59 (8.52–8.74) | 21.71 (21.34–21.87) |
| @nestjs/platform-express + passport-jwt          | ^12.7.0    | ✓      | 85572.8 (85312–86094.4) | 11.19 (11.12–11.22) | 22.33 (22.27–22.47) |
| @nestjs/platform-express + passport-jwt/swagger  | ^12.7.0    | ✓      | 85086.4 (85067.2–86310.4) | 11.25 (11.09–11.26) | 22.21 (22.20–22.53) |

Secured variants cycle through all 14 operations across 8 routes; plain variants measure `GET /`.


# Test Run
```shell
docker build . -t typeix/benchmarks
docker run --cpus=4 --memory=4g --volume=$(pwd)/results:/usr/src/app/results typeix/benchmarks
```
