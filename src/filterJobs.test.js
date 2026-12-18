import { describe, it, expect } from 'vitest'
import { filterJobs } from './filterJobs.js'
import { jobs } from './jobs.js'

describe('filterJobs', () => {
  it('returns every job when category is All and search is empty', () => {
    expect(filterJobs(jobs)).toHaveLength(jobs.length)
  })

  it('returns only jobs in the chosen category', () => {
    const result = filterJobs(jobs, 'Engineering')
    expect(result.length).toBeGreaterThan(0)
    expect(result.every((job) => job.category === 'Engineering')).toBe(true)
  })

  it('searches titles and companies without caring about case', () => {
    expect(filterJobs(jobs, 'All', 'devops')[0].title).toBe('DevOps Engineer (AWS)')
    expect(filterJobs(jobs, 'All', 'BRIGHTDESK')).toHaveLength(1)
  })
})

describe('job data', () => {
  it('gives every job the fields the page needs', () => {
    for (const job of jobs) {
      expect(job.title).toBeTruthy()
      expect(job.company).toBeTruthy()
      expect(job.category).toBeTruthy()
      expect(job.eligibility).toBeTruthy()
    }
  })

  it('gives every job a unique id', () => {
    const ids = jobs.map((job) => job.id)
    expect(new Set(ids).size).toBe(ids.length)
  })
})
