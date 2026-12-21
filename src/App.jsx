import { useState } from 'react'
import { jobs, CATEGORIES } from './jobs.js'
import { filterJobs } from './filterJobs.js'

function JobCard({ job }) {
  return (
    <article className="job-card">
      <div className="job-main">
        <div className="company-badge" aria-hidden="true">
          {job.company.charAt(0)}
        </div>
        <div>
          <h3>{job.title}</h3>
          <p className="company">{job.company}</p>
          <div className="tags">
            <span className="tag">{job.location}</span>
            <span className="tag">{job.type}</span>
            <span className="tag tag-salary">{job.salary}</span>
          </div>
        </div>
      </div>
      <div className="job-side">
        <span className="eligible">✓ {job.eligibility}</span>
        <span className="posted">Posted {job.posted}</span>
        <a className="apply" href="#" onClick={(e) => e.preventDefault()}>
          Apply
        </a>
      </div>
    </article>
  )
}

export default function App() {
  const [category, setCategory] = useState('All')
  const [search, setSearch] = useState('')
  const visibleJobs = filterJobs(jobs, category, search)

  return (
    <>
      <header className="site-header">
        <div className="container header-inner">
          <a className="logo" href="/">
            <img className="logo-mark" src="/favicon.png" alt="" width="40" height="40" />
            <span className="logo-name">
              AfroRemote<span className="logo-dot">.</span>
            </span>{' '}
            <span className="demo-label">demo</span>
          </a>
          <nav>
            <a href="#jobs">Jobs</a>
            <a href="#community">Community</a>
          </nav>
        </div>
      </header>

      <section className="hero">
        <div className="container">
          <img className="hero-logo" src="/logo.png" alt="AfroRemote logo" width="140" height="140" />
          <h1>Remote jobs open to African talent</h1>
          <p className="hero-sub">
            Hand-picked remote roles, checked for eligibility, updated every day.
          </p>
          <input
            className="search"
            type="search"
            placeholder="Search by job title or company"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            aria-label="Search jobs"
          />
          <p className="stats">{jobs.length} open roles this week</p>
        </div>
      </section>

      <main className="container" id="jobs">
        <div className="chips" role="tablist" aria-label="Job categories">
          {CATEGORIES.map((name) => (
            <button
              key={name}
              className={name === category ? 'chip chip-active' : 'chip'}
              onClick={() => setCategory(name)}
            >
              {name}
            </button>
          ))}
        </div>

        <div className="job-list">
          {visibleJobs.length === 0 ? (
            <p className="empty">No jobs match that search yet. Check back tomorrow.</p>
          ) : (
            visibleJobs.map((job) => <JobCard key={job.id} job={job} />)
          )}
        </div>
      </main>

      <section className="cta" id="community">
        <div className="container">
          <h2>Get new jobs every morning</h2>
          <p>Join the community for daily picks and application tips.</p>
          <p className="warning">Never pay anyone to get a job.</p>
        </div>
      </section>

      <footer className="site-footer">
        <div className="container">
          Demo site deployed with AWS CodePipeline, CodeBuild, S3 and CloudFront.
        </div>
      </footer>
    </>
  )
}
