'use strict'

const crypto = require('node:crypto')

const JWT_SECRET = process.env.JWT_SECRET ?? 'benchmark-jwt-secret'

const SECURED_HANDLERS = new Set([
  'typeix-resty-secured.js',
  'nestjs-express-secured.js',
  'typeix-resty-security.js',
  'nestjs-express-security.js',
  'nestjs-fastify-security.js',
  'hono-security.js',
  'hono-secured.js'
])

function base64url(value) {
  return Buffer.from(value).toString('base64url')
}

function signJwt() {
  const now = Math.floor(Date.now() / 1000)
  const header = base64url(JSON.stringify({alg: 'HS256', typ: 'JWT'}))
  const payload = base64url(JSON.stringify({
    sub: 'bench',
    grants: ['ROLE_USER'],
    iat: now,
    exp: now + 86400
  }))
  const signature = crypto
    .createHmac('sha256', JWT_SECRET)
    .update(`${header}.${payload}`)
    .digest('base64url')
  return `${header}.${payload}.${signature}`
}

function buildRequests(token) {
  const auth = {Authorization: `Bearer ${token}`}
  const json = {...auth, 'Content-Type': 'application/json'}

  return [
    {method: 'GET', path: '/'},
    {method: 'GET', path: '/health'},
    {method: 'GET', path: '/users', headers: auth},
    {method: 'POST', path: '/users', headers: json, body: JSON.stringify({name: 'Ada'})},
    {method: 'GET', path: '/users/u-1', headers: auth},
    {method: 'PUT', path: '/users/u-1', headers: json, body: JSON.stringify({name: 'Ada'})},
    {method: 'PATCH', path: '/users/u-1', headers: json, body: JSON.stringify({name: 'Ada'})},
    {method: 'DELETE', path: '/users/u-1', headers: auth},
    {method: 'GET', path: '/me', headers: auth},
    {method: 'GET', path: '/products', headers: auth},
    {method: 'GET', path: '/products/p-1', headers: auth},
    {method: 'POST', path: '/products', headers: json, body: JSON.stringify({id: 'p-1', name: 'Keyboard'})},
    {method: 'GET', path: '/orders', headers: auth},
    {method: 'POST', path: '/orders', headers: json, body: JSON.stringify({id: 'o-1', userId: 'u-1'})}
  ]
}

function requestsFor(handler) {
  if (!SECURED_HANDLERS.has(handler)) {
    return undefined
  }
  return buildRequests(signJwt())
}

module.exports = {
  requestsFor
}
