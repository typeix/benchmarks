'use strict'

const autocannon = require('autocannon')
const fs = require('fs')
const compare = require('autocannon-compare')
const path = require('path')
const { promisify } = require('util')
const {requestsFor} = require('./routes')

const writeFile = promisify(fs.writeFile)
const mkdir = promisify(fs.mkdir)
const access = promisify(fs.access)

const resultsDirectory = path.join(process.cwd(), 'results')

const measure = (opts = {}, handler) => new Promise((resolve, reject) => {
  const requestOptions = {
    ...opts,
    url: 'http://localhost:3000'
  }
  const requests = requestsFor(handler)
  if (requests) {
    requestOptions.requests = requests
  }
  autocannon(requestOptions, (err, result) => {
    if (err) {
      reject(err)
    } else {
      resolve(result)
    }
  })
})

const median = values => {
  const sorted = [...values].sort((a, b) => a - b)
  const middle = Math.floor(sorted.length / 2)
  return sorted.length % 2 === 0
    ? (sorted[middle - 1] + sorted[middle]) / 2
    : sorted[middle]
}

const summarize = (results, metric) => {
  const values = results.map(result => result[metric].average)
  return {
    median: median(values),
    min: Math.min(...values),
    max: Math.max(...values),
    values
  }
}

const aggregate = (handler, results) => {
  if (results.length === 1) {
    return {...results[0], server: handler}
  }
  const sorted = [...results].sort((a, b) => a.requests.average - b.requests.average)
  const representative = sorted[Math.floor(sorted.length / 2)]
  return {
    ...representative,
    server: handler,
    aggregation: {
      rounds: results.length,
      requests: summarize(results, 'requests'),
      latency: summarize(results, 'latency'),
      throughput: summarize(results, 'throughput')
    }
  }
}

const writeResult = async (handler, result) => {
  try {
    await access(resultsDirectory)
  } catch (e) {
    await mkdir(resultsDirectory)
  }

  result.server = handler

  const dest = path.join(resultsDirectory, `${handler}.json`)
  return writeFile(dest, JSON.stringify(result))
}

module.exports.fire = async (opts, handler, save) => {
  const result = await measure(opts, handler)
  return save ? writeResult(handler, result) : null
}

module.exports.measure = measure
module.exports.aggregate = aggregate
module.exports.writeResult = writeResult

module.exports.compare = (a, b) => {
  const resA = require(`${resultsDirectory}/${a}.json`)
  const resB = require(`${resultsDirectory}/${b}.json`)
  const comp = compare(resA, resB)
  if (comp.equal) {
    return true
  } else if (comp.aWins) {
    return {
      diff: comp.requests.difference,
      fastest: a,
      slowest: b,
      fastestAverage: resA.requests.average,
      slowestAverage: resB.requests.average
    }
  }
  return {
    diff: compare(resB, resA).requests.difference,
    fastest: b,
    slowest: a,
    fastestAverage: resB.requests.average,
    slowestAverage: resA.requests.average
  }
}
