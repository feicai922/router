import test from 'node:test'
import assert from 'node:assert/strict'
import { probeService } from '../src/serviceHealth.js'

test('reports online when the service probe resolves', async () => {
  const result = await probeService('http://192.168.1.2:8080/', {
    fetchFn: async () => new Response('', { status: 200 }),
  })

  assert.equal(result, 'online')
})

test('reports offline when the service probe rejects', async () => {
  const result = await probeService('http://192.168.1.2:8080/', {
    fetchFn: async () => { throw new TypeError('Network error') },
  })

  assert.equal(result, 'offline')
})
