// Returns the jobs that match a category and a search term.
// Search looks at the title and the company name, ignoring case.
export function filterJobs(jobs, category = 'All', search = '') {
  const term = search.trim().toLowerCase()

  return jobs.filter((job) => {
    const inCategory = category === 'All' || job.category === category
    const matchesSearch =
      term === '' ||
      job.title.toLowerCase().includes(term) ||
      job.company.toLowerCase().includes(term)
    return inCategory && matchesSearch
  })
}
