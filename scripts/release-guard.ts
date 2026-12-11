export const BREAKING_LABEL = 'breaking-change'

export type BreakingPr = { number: number; title: string; url: string }

export type ReleaseContext =
  | { event: 'workflow_dispatch'; semver: string; packageVersion: string }
  | { event: 'pull_request'; headRef: string; merged: boolean }

export type ReleasePlan =
  | { check: false; reason: string }
  | { check: true; newMajor: boolean; describe: string }

export type GuardResult = { ok: boolean; message: string }

export type GitHubGet = (path: string) => Promise<unknown>

export class GitHubError extends Error {
  status: number
  constructor(status: number, message: string) {
    super(message)
    this.status = status
  }
}

type Version = { major: number; prerelease: boolean; raw: string }

export function parseVersion(text: string): Version {
  const match = /^v?(\d+)\.(\d+)\.(\d+)(-[0-9A-Za-z.-]+)?$/.exec(text.trim())
  if (!match) throw new Error(`"${text}" is not a semver version`)
  return {
    major: Number(match[1]),
    prerelease: match[4] !== undefined,
    raw: text.trim().replace(/^v/, '')
  }
}

const MAJOR = new Set(['major', 'premajor'])
const NON_MAJOR = new Set(['patch', 'minor', 'prepatch', 'preminor'])

export function planRelease(
  context: ReleaseContext,
  latestStable: string | null
): ReleasePlan {
  if (context.event === 'pull_request') {
    if (!context.merged) {
      return { check: false, reason: 'the pull request was closed unmerged' }
    }
    const match = /^release\/(.+)$/.exec(context.headRef)
    if (!match) {
      return {
        check: false,
        reason: `${context.headRef || 'the head branch'} is not a release branch`
      }
    }
    if (latestStable === null) {
      return { check: false, reason: 'there is no stable release yet' }
    }
    const version = parseVersion(match[1])
    return {
      check: true,
      newMajor: version.major > parseVersion(latestStable).major,
      describe: `The release pull request (${context.headRef}) publishes ${version.raw}`
    }
  }

  const semver = context.semver.trim()
  if (!MAJOR.has(semver) && !NON_MAJOR.has(semver) && semver !== 'prerelease') {
    throw new Error(`Unknown semver choice "${context.semver}"`)
  }
  if (latestStable === null) {
    return { check: false, reason: 'there is no stable release yet' }
  }
  if (MAJOR.has(semver)) {
    return { check: true, newMajor: true, describe: `\`${semver}\`` }
  }
  if (semver === 'prerelease') {
    const current = parseVersion(context.packageVersion)
    return {
      check: true,
      newMajor:
        current.prerelease && current.major > parseVersion(latestStable).major,
      describe: `\`prerelease\` from ${current.raw}`
    }
  }
  return { check: true, newMajor: false, describe: `\`${semver}\`` }
}

function advice(context: ReleaseContext, latestStable: string): string {
  const next = parseVersion(latestStable).major + 1
  if (context.event === 'pull_request') {
    return [
      `Nothing was published. package.json on main now carries the merged version, so run the release workflow again with \`major\` (or \`premajor\` for a release candidate) to release ${next}.0.0, and delete the draft release for ${context.headRef.replace(/^release\//, '')}.`,
      `If a pull request below is not really breaking, remove its \`${BREAKING_LABEL}\` label and re-run this job.`
    ].join('\n')
  }
  return [
    `Run the release workflow again with \`major\`, or \`premajor\` for a ${next}.0.0 release candidate.`,
    `If a pull request below is not really breaking, remove its \`${BREAKING_LABEL}\` label and run the workflow again.`
  ].join('\n')
}

export function evaluateRelease(
  context: ReleaseContext,
  latestStable: string | null,
  breakingPrs: BreakingPr[]
): GuardResult {
  const plan = planRelease(context, latestStable)
  if (!plan.check) {
    return { ok: true, message: `Release guard skipped: ${plan.reason}.` }
  }
  if (plan.newMajor) {
    return {
      ok: true,
      message: `${plan.describe} is a new major release, so breaking changes can ship.`
    }
  }
  if (breakingPrs.length === 0) {
    return {
      ok: true,
      message: `No unreleased \`${BREAKING_LABEL}\` pull requests since ${latestStable}.`
    }
  }
  const list = breakingPrs
    .map(pr => `- #${pr.number} ${pr.title} (${pr.url})`)
    .join('\n')
  return {
    ok: false,
    message: [
      `${plan.describe} is not a new major release, but ${breakingPrs.length === 1 ? 'this pull request carries' : 'these pull requests carry'} \`${BREAKING_LABEL}\` and ${breakingPrs.length === 1 ? 'has' : 'have'} not been released since ${latestStable}:`,
      '',
      list,
      '',
      advice(context, latestStable!)
    ].join('\n')
  }
}

export async function latestStableRelease(
  get: GitHubGet,
  repo: string
): Promise<string | null> {
  try {
    const release = (await get(`/repos/${repo}/releases/latest`)) as {
      tag_name: string
    }
    return release.tag_name
  } catch (error) {
    if (error instanceof GitHubError && error.status === 404) return null
    throw error
  }
}

type CompareResponse = { total_commits: number; commits: { sha: string }[] }
type CommitPull = {
  number: number
  title: string
  html_url: string
  merged_at: string | null
  base: { ref: string }
  labels: { name: string }[]
}

export async function collectBreakingPrs(
  get: GitHubGet,
  {
    repo,
    base,
    head,
    branch = 'main',
    concurrency = 8
  }: {
    repo: string
    base: string
    head: string
    branch?: string
    concurrency?: number
  }
): Promise<BreakingPr[]> {
  const shas: string[] = []
  let total = 0
  for (let page = 1; ; page++) {
    const compare = (await get(
      `/repos/${repo}/compare/${encodeURIComponent(base)}...${encodeURIComponent(head)}?per_page=100&page=${page}`
    )) as CompareResponse
    total = compare.total_commits
    shas.push(...compare.commits.map(commit => commit.sha))
    if (compare.commits.length === 0 || shas.length >= total) break
  }
  if (shas.length < total) {
    throw new Error(
      `GitHub returned ${shas.length} of the ${total} commits in ${base}...${head}, so unreleased breaking changes cannot be ruled out.`
    )
  }

  const found = new Map<number, BreakingPr>()
  for (let start = 0; start < shas.length; start += concurrency) {
    const batch = shas.slice(start, start + concurrency)
    const results = await Promise.all(
      batch.map(
        sha =>
          get(`/repos/${repo}/commits/${sha}/pulls`) as Promise<CommitPull[]>
      )
    )
    for (const pull of results.flat()) {
      if (
        pull.merged_at &&
        pull.base.ref === branch &&
        pull.labels.some(label => label.name === BREAKING_LABEL)
      ) {
        found.set(pull.number, {
          number: pull.number,
          title: pull.title,
          url: pull.html_url
        })
      }
    }
  }
  return [...found.values()].sort((a, b) => a.number - b.number)
}

export function gitHubGet({
  token,
  apiUrl = 'https://api.github.com'
}: {
  token?: string
  apiUrl?: string
}): GitHubGet {
  return async path => {
    const response = await fetch(`${apiUrl}${path}`, {
      headers: {
        Accept: 'application/vnd.github+json',
        'X-GitHub-Api-Version': '2022-11-28',
        ...(token ? { Authorization: `Bearer ${token}` } : {})
      }
    })
    if (!response.ok) {
      throw new GitHubError(
        response.status,
        `GET ${path} failed: ${response.status} ${await response.text()}`
      )
    }
    return response.json()
  }
}
