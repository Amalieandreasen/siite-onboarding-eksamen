import request from 'supertest'
import { createApp } from '../src/app'

describe('GET /api/health', () => {
  it('svarer med status ok', async () => {
    const res = await request(createApp()).get('/api/health')
    expect(res.status).toBe(200)
    expect(res.body).toEqual({ status: 'ok' })
  })

  it('giver 404 på ukendte ruter', async () => {
    const res = await request(createApp()).get('/api/findes-ikke')
    expect(res.status).toBe(404)
  })
})
