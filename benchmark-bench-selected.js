'use strict'

const fs = require('fs')
const path = require('path')
const bench = require('./lib/bench')
const { dependencies } = require('./package')

const packages = {
    express: { hasRouter: true },
    fastify: { checked: false, hasRouter: true },
    hono: { checked: true, hasRouter: true },
    'hono-security.js': { checked: true, hasRouter: true, package: 'hono' },
    'hono-secured.js': { checked: true, hasRouter: true, package: 'hono' },
    'nestjs-fastify.js': { checked: true, hasRouter: true, package: '@nestjs/platform-fastify' },
    'nestjs-fastify-security.js': { checked: true, hasRouter: true, package: '@nestjs/platform-fastify' },
    'nestjs-express.js': { checked: true, hasRouter: true, package: '@nestjs/platform-express' },
    'nestjs-express-secured.js': { checked: true, hasRouter: true, package: '@nestjs/platform-express' },
    'nestjs-express-security.js': { checked: true, hasRouter: true, package: '@nestjs/platform-express' },
    'typeix-resty.js': { checked: true,  hasRouter: true, package: '@typeix/resty' },
    'typeix-resty-secured.js': { checked: true, hasRouter: true, package: '@typeix/resty' },
    'typeix-resty-security.js': { checked: true, hasRouter: true, package: '@typeix/resty' },
    'typeix-router.js': { checked: true, hasRouter: true, package: '@typeix/router' }
}
function versionOf(module) {
    try {
        return require(require.resolve(module + '/package.json')).version
    } catch (error) {
        let dir = path.dirname(require.resolve(module))
        while (!fs.existsSync(path.join(dir, 'package.json'))) {
            dir = path.dirname(dir)
        }
        return require(path.join(dir, 'package.json')).version
    }
}

const choices = [];
Object.keys(packages).forEach(pkg => {
    if (!packages[pkg].version) {
        const module = dependencies[pkg] ? pkg : packages[pkg].package
        packages[pkg].version = versionOf(module)
    }
    choices.push(pkg)
})

run().catch(err => {
    console.error(err)
    process.exit(1)
})

async function run() {
    return bench({
        all: 'n',
        connections: 100,
        pipelining: 10,
        duration: 40,
        rounds: 3
    }, choices)
}
