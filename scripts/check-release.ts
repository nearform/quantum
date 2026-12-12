import { appendFileSync, readFileSync } from 'node:fs'
import path from 'node:path'
import {
  collectBreakingPrs,
  evaluateRelease,
  gitHubGet,
  latestStableRelease,
  planRelease
} from './release-guard.ts'
import type { BreakingPr, ReleaseContext } from './release-guard.ts'

type Fixture = {
  latestStable: string | null
  breakingPrs: BreakingPr[]
  packageVersion?: string
}

const env = process.env
const root = path.resolve(import.meta.dirname, '..')
const fixtureIndex = process.argv.indexOf('--fixture')
const fixture: Fixture | null =
  fixtureIndex === -1
    ? null
    : JSON.parse(readFileSync(process.argv[fixtureIndex + 1], 'utf8'))

const packageVersion =
  fixture?.packageVersion ??
  JSON.parse(readFileSync(path.join(root, 'package.json'), 'utf8')).version

const eventName = env.GITHUB_EVENT_NAME ?? 'workflow_dispatch'
const context: ReleaseContext =
  eventName === 'pull_request'
    ? {
        event: 'pull_request',
        headRef: env.HEAD_REF ?? '',
        merged: env.PR_MERGED === 'true'
      }
    : { event: 'workflow_dispatch', semver: env.SEMVER ?? '', packageVersion }

async function main() {
  const repo = env.GITHUB_REPOSITORY ?? 'nearform/quantum'
  const get = gitHubGet({ token: env.GITHUB_TOKEN, apiUrl: env.GITHUB_API_URL })

  const latestStable = fixture
    ? fixture.latestStable
    : await latestStableRelease(get, repo)
  const plan = planRelease(context, latestStable)
  const breakingPrs =
    plan.check && !plan.newMajor && latestStable !== null
      ? (fixture?.breakingPrs ??
        (await collectBreakingPrs(get, {
          repo,
          base: latestStable,
          head: env.HEAD_SHA ?? env.GITHUB_SHA ?? 'main'
        })))
      : []

  const result = evaluateRelease(context, latestStable, breakingPrs)

  if (env.GITHUB_STEP_SUMMARY) {
    appendFileSync(
      env.GITHUB_STEP_SUMMARY,
      `## Release guard\n\n${result.message}\n`
    )
  }

  if (result.ok) {
    console.log(result.message)
  } else {
    console.error(result.message)
    if (env.GITHUB_ACTIONS) {
      console.log(
        `::error title=Release guard::${result.message.split('\n')[0].replace(/%/g, '%25')}`
      )
    }
    process.exitCode = 1
  }
}

main().catch(error => {
  console.error(error)
  process.exitCode = 1
})
