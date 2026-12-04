import assert from 'node:assert/strict'
import { getTrustedClientIp } from '../lib/trusted-client-ip.js'

assert.equal(getTrustedClientIp(new Headers({ 'cf-connecting-ip': '203.0.113.7', 'x-forwarded-for': '198.51.100.9' })), '203.0.113.7')
assert.equal(getTrustedClientIp(new Headers({ 'x-forwarded-for': '198.51.100.9, 10.0.0.1' })), '198.51.100.9')
assert.equal(getTrustedClientIp(new Headers({ 'cf-connecting-ip': '2001:db8::1' })), '2001:db8::1')
assert.equal(getTrustedClientIp(new Headers({ 'cf-connecting-ip': 'bad-ip;spoof' })), '127.0.0.1')
assert.equal(getTrustedClientIp(new Headers()), '127.0.0.1')

console.log('Trusted Worker client IP tests passed')