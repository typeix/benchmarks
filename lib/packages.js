'use strict'

const fs = require('fs')
const path = require('path')
const { dependencies } = require('../package')

const packages = {
  express: { hasRouter: true },
  fastify: { checked: false, hasRouter: true },
  hono: { hasRouter: true },
  'hono-security.js': { checked: false, hasRouter: true, package: 'hono' },
  'hono-secured.js': { checked: false, hasRouter: true, package: 'hono' },
  'nestjs-fastify.js': { checked: false, hasRouter: true, package: '@nestjs/platform-fastify' },
  'nestjs-fastify-security.js': { checked: false, hasRouter: true, package: '@nestjs/platform-fastify' },
  'nestjs-express.js': { checked: false, hasRouter: true, package: '@nestjs/platform-express' },
  'nestjs-express-secured.js': { checked: false, hasRouter: true, package: '@nestjs/platform-express' },
  'nestjs-express-security.js': { checked: false, hasRouter: true, package: '@nestjs/platform-express' },
  'typeix-resty.js': { checked: false,  hasRouter: true, package: '@typeix/resty' },
  'typeix-resty-secured.js': { checked: false, hasRouter: true, package: '@typeix/resty' },
  'typeix-resty-security.js': { checked: false, hasRouter: true, package: '@typeix/resty' },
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

let choices = []
Object.keys(packages).forEach(pkg => {
  if (!packages[pkg].version) {
    const module = dependencies[pkg] ? pkg : packages[pkg].package
    packages[pkg].version = versionOf(module)
  }
  choices.push(pkg)
})

module.exports = {
  choices: choices.sort(),

  list: (extra = false) => {
    return choices
      .map(c => {
        return extra === !!packages[c].extra
          ? Object.assign({}, packages[c], { name: c })
          : null
      })
      .filter(c => c)
  },

  info: module => {
    return packages[module]
  }
}
