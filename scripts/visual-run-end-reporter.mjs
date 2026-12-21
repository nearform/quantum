import { mkdirSync, writeFileSync } from 'node:fs'

export default class VisualRunEndReporter {
  onTestRunEnd(_testModules, unhandledErrors, reason) {
    mkdirSync('visual-regression', { recursive: true })
    writeFileSync(
      'visual-regression/run-end.json',
      JSON.stringify({
        reason,
        unhandledErrors: unhandledErrors.map(
          error => error.message ?? String(error)
        )
      })
    )
  }
}
