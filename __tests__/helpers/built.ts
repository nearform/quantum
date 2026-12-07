import { describe, expect } from '@jest/globals'
import fs from 'node:fs'
import path from 'node:path'

export const describeIfBuilt = (entry: string) => {
  if (fs.existsSync(entry)) return describe
  const testFile = path.basename(expect.getState().testPath ?? 'jest')
  console.warn(
    `[${testFile}] ${path.relative(process.cwd(), entry)} not found, so the built-package tests in this file were skipped. Run \`npm run build\` before \`npm test\` to include them.`
  )
  return describe.skip
}
