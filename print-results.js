const fs = require("fs");
const resultsPath = "./results";
const pkg = JSON.parse(fs.readFileSync("package.json").toString());
// create reports
const packages = fs.readdirSync(resultsPath)
	.map(file => {
		return {
			name: file.replace(".json", "").replace(".js", ""),
			data: JSON.parse(fs.readFileSync(resultsPath + "/" + file).toString())
		}
	});
packages.sort((a, b) =>
	a.data.latency.average - b.data.latency.average ||
	b.data.requests.average - a.data.requests.average);
packages.forEach(item => {
	const name = getName(item.name);
	const version = Reflect.get(pkg.dependencies, getDependencyName(item.name));
	const requests = formatMetric(item.data, "requests", v => v);
	const latency = formatMetric(item.data, "latency", v => v.toFixed(2));
	const throughput = formatMetric(item.data, "throughput", v => (v / 1000000).toFixed(2));
	console.log(`| ${name} | ${version} | ✓ | ${requests} | ${latency} | ${throughput} |`);
});

function formatMetric(data, metric, format) {
	const aggregation = data.aggregation && data.aggregation[metric];
	if (aggregation) {
		return `${format(aggregation.median)} (${format(aggregation.min)}–${format(aggregation.max)})`;
	}
	return format(data[metric].average);
}

function getDependencyName(value) {
	if (value === "nestjs-express-secured" || value === "nestjs-express-security") {
		return "@nestjs/platform-express";
	} else if (value === "nestjs-fastify-security") {
		return "@nestjs/platform-fastify";
	} else if (value === "typeix-resty-secured" || value === "typeix-resty-security") {
		return "@typeix/resty";
	} else if (value === "hono-secured" || value === "hono-security") {
		return "hono";
	}
	return getName(value);
}

function getName(value) {
	if (value === "nestjs-express-secured") {
		return "@nestjs/platform-express + passport-jwt/swagger";
	} else if (value === "nestjs-express-security") {
		return "@nestjs/platform-express + passport-jwt";
	} else if (value === "nestjs-fastify-security") {
		return "@nestjs/platform-fastify + passport-jwt";
	} else if (value === "typeix-resty-secured") {
		return "@typeix/resty + security/swagger";
	} else if (value === "typeix-resty-security") {
		return "@typeix/resty + security";
	} else if (value === "hono-secured") {
		return "hono + jwt/swagger";
	} else if (value === "hono-security") {
		return "hono + jwt";
	} else if (value.indexOf("nestjs") > -1) {
		return "@" + value.replace("-", "/platform-");
	} else if (value.indexOf("typeix") > -1) {
		return "@" + value.replace("-", "/");
	}
	return value;
}
