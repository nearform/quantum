import { describe, expect, it } from '@jest/globals'
import { spawnSync } from 'node:child_process'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import {
  collectBreakingPrs,
  evaluateRelease,
  GitHubError,
  latestStableRelease
} from '../scripts/release-guard'
import type { BreakingPr, GitHubGet } from '../scripts/release-guard'

const LATEST = 'v2.0.1'
const BREAKING: BreakingPr[] = [
  {
    number: 1414,
    title: 'feat(control-label)!: remove the deprecated varticalAlign prop',
    url: 'https://github.com/nearform/quantum/pull/1414'
  }
]

const dispatch = (semver: string, packageVersion = '2.0.1') =>
  ({ event: 'workflow_dispatch', semver, packageVersion }) as const
const merge = (headRef: string, merged = true) =>
  ({ event: 'pull_request', headRef, merged }) as const

describe('evaluateRelease on workflow_dispatch with unreleased breaking PRs', () => {
  it.each([
    ['major', '2.0.1', true],
    ['premajor', '2.0.1', true],
    ['prerelease', '3.0.0-rc.0', true],
    ['prerelease', '2.0.2-rc.0', false],
    ['prerelease', '2.0.1', false],
    ['patch', '2.0.1', false],
    ['minor', '2.0.1', false],
    ['prepatch', '2.0.1', false],
    ['preminor', '2.0.1', false]
  ])('%s from %s passes: %s', (semver, packageVersion, ok) => {
    const result = evaluateRelease(
      dispatch(semver, packageVersion),
      LATEST,
      BREAKING
    )

    expect(result.ok).toBe(ok)
  })

  it('names each breaking PR with its number, title and link', () => {
    const result = evaluateRelease(dispatch('minor'), LATEST, BREAKING)

    expect(result.message).toContain(
      '- #1414 feat(control-label)!: remove the deprecated varticalAlign prop (https://github.com/nearform/quantum/pull/1414)'
    )
  })

  it('tells you to dispatch major or premajor instead', () => {
    const result = evaluateRelease(dispatch('patch'), LATEST, BREAKING)

    expect(result.message).toContain(
      'Run the release workflow again with `major`, or `premajor` for a 3.0.0 release candidate.'
    )
  })

  it('rejects an empty semver instead of treating it as non-major', () => {
    expect(() => evaluateRelease(dispatch(''), LATEST, BREAKING)).toThrow(
      'Unknown semver choice ""'
    )
  })
})

describe('evaluateRelease with no unreleased breaking PRs', () => {
  it.each(['patch', 'minor', 'prepatch', 'preminor', 'prerelease'])(
    '%s passes',
    semver => {
      const result = evaluateRelease(dispatch(semver), LATEST, [])

      expect(result.ok).toBe(true)
    }
  )

  it('passes a release PR that is not a new major', () => {
    const result = evaluateRelease(merge('release/v2.1.0'), LATEST, [])

    expect(result.ok).toBe(true)
  })
})

describe('evaluateRelease on a merged release PR with unreleased breaking PRs', () => {
  it.each([
    ['release/v3.0.0', true],
    ['release/v3.0.0-rc.0', true],
    ['release/v2.1.0', false],
    ['release/v2.0.2-rc.0', false]
  ])('%s passes: %s', (headRef, ok) => {
    const result = evaluateRelease(merge(headRef), LATEST, BREAKING)

    expect(result.ok).toBe(ok)
  })

  it('says nothing was published and which choice to use instead', () => {
    const result = evaluateRelease(merge('release/v2.1.0'), LATEST, BREAKING)

    expect(result.message).toContain(
      'Nothing was published. package.json on main now carries the merged version, so run the release workflow again with `major` (or `premajor` for a release candidate) to release 3.0.0, and delete the draft release for v2.1.0.'
    )
  })

  it.each([
    ['an unmerged release PR', merge('release/v2.1.0', false)],
    ['a merged non-release PR', merge('fix/something')]
  ])('skips %s', (_, context) => {
    const result = evaluateRelease(context, LATEST, BREAKING)

    expect(result).toEqual({
      ok: true,
      message: expect.stringContaining('Release guard skipped')
    })
  })
})

it('evaluateRelease skips the check before the first stable release', () => {
  const result = evaluateRelease(dispatch('minor'), null, BREAKING)

  expect(result.ok).toBe(true)
})

const pull = (
  number: number,
  overrides: Partial<{
    merged_at: string | null
    base: { ref: string }
    labels: { name: string }[]
  }> = {}
) => ({
  number,
  title: `PR ${number}`,
  html_url: `https://github.com/o/r/pull/${number}`,
  merged_at: '2026-12-10T10:00:00Z',
  base: { ref: 'main' },
  labels: [{ name: 'breaking-change' }],
  ...overrides
})

const fakeGitHub =
  (routes: Record<string, unknown>): GitHubGet =>
  async path => {
    if (!(path in routes)) throw new GitHubError(404, `no route for ${path}`)
    return routes[path]
  }

describe('collectBreakingPrs', () => {
  const compare = (page: number) =>
    `/repos/o/r/compare/v2.0.1...abc?per_page=100&page=${page}`

  it('returns merged breaking-change PRs into main from every compare page, once each', async () => {
    const pageOne = Array.from({ length: 100 }, (_, i) => ({ sha: `a${i}` }))
    const routes: Record<string, unknown> = {
      [compare(1)]: { total_commits: 101, commits: pageOne },
      [compare(2)]: { total_commits: 101, commits: [{ sha: 'last' }] },
      '/repos/o/r/commits/last/pulls': [pull(9)]
    }
    for (const { sha } of pageOne)
      routes[`/repos/o/r/commits/${sha}/pulls`] = []
    routes['/repos/o/r/commits/a0/pulls'] = [pull(3)]
    routes['/repos/o/r/commits/a1/pulls'] = [pull(3)]

    const prs = await collectBreakingPrs(fakeGitHub(routes), {
      repo: 'o/r',
      base: 'v2.0.1',
      head: 'abc'
    })

    expect(prs.map(pr => pr.number)).toEqual([3, 9])
  })

  it('rejects when GitHub returns fewer commits than the comparison holds', async () => {
    const pageOne = Array.from({ length: 100 }, (_, i) => ({ sha: `a${i}` }))
    const routes: Record<string, unknown> = {
      [compare(1)]: { total_commits: 300, commits: pageOne },
      [compare(2)]: { total_commits: 300, commits: [] }
    }
    for (const { sha } of pageOne)
      routes[`/repos/o/r/commits/${sha}/pulls`] = []

    await expect(
      collectBreakingPrs(fakeGitHub(routes), {
        repo: 'o/r',
        base: 'v2.0.1',
        head: 'abc'
      })
    ).rejects.toThrow('GitHub returned 100 of the 300 commits')
  })

  it('ignores unlabelled, unmerged and other-branch PRs', async () => {
    const routes = {
      [compare(1)]: { total_commits: 1, commits: [{ sha: 'x' }] },
      '/repos/o/r/commits/x/pulls': [
        pull(1, { labels: [{ name: 'enhancement' }] }),
        pull(2, { merged_at: null }),
        pull(3, { base: { ref: 'release/v2.0.2' } })
      ]
    }

    const prs = await collectBreakingPrs(fakeGitHub(routes), {
      repo: 'o/r',
      base: 'v2.0.1',
      head: 'abc'
    })

    expect(prs).toEqual([])
  })
})

describe('latestStableRelease', () => {
  it('returns the latest release tag', async () => {
    const get = fakeGitHub({
      '/repos/o/r/releases/latest': { tag_name: 'v2.0.1' }
    })

    await expect(latestStableRelease(get, 'o/r')).resolves.toBe('v2.0.1')
  })

  it('returns null when the repo has no release', async () => {
    await expect(latestStableRelease(fakeGitHub({}), 'o/r')).resolves.toBe(null)
  })
})

describe('scripts/check-release.ts with a fixture', () => {
  const runGuard = (semver: string) => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'release-guard-'))
    const fixture = path.join(dir, 'fixture.json')
    fs.writeFileSync(
      fixture,
      JSON.stringify({ latestStable: LATEST, breakingPrs: BREAKING })
    )
    const {
      GITHUB_STEP_SUMMARY: _summary,
      GITHUB_ACTIONS: _actions,
      ...env
    } = process.env
    const result = spawnSync(
      process.execPath,
      [
        '--disable-warning=MODULE_TYPELESS_PACKAGE_JSON',
        path.join(__dirname, '../scripts/check-release.ts'),
        '--fixture',
        fixture
      ],
      {
        encoding: 'utf8',
        env: { ...env, GITHUB_EVENT_NAME: 'workflow_dispatch', SEMVER: semver }
      }
    )
    fs.rmSync(dir, { recursive: true, force: true })
    return result
  }

  it('exits 1 and names the PR for minor', () => {
    const result = runGuard('minor')

    expect({ status: result.status, stderr: result.stderr }).toEqual({
      status: 1,
      stderr: expect.stringContaining('#1414')
    })
  })

  it('exits 0 for major', () => {
    const result = runGuard('major')

    expect(result.status).toBe(0)
  })
})
