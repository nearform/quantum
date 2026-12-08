import { execFileSync } from 'node:child_process'
import { mkdirSync, mkdtempSync, readdirSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'

const root = resolve(import.meta.dirname, '..')
const app = mkdtempSync(join(tmpdir(), 'quantum-next-smoke-'))
const npm = process.platform === 'win32' ? 'npm.cmd' : 'npm'

const run = (args, cwd) =>
  execFileSync(npm, args, {
    cwd,
    stdio: 'inherit',
    shell: process.platform === 'win32'
  })

run(['pack', '--ignore-scripts', '--pack-destination', app], root)
const tarball = readdirSync(app).find(file => file.endsWith('.tgz'))

writeFileSync(
  join(app, 'package.json'),
  JSON.stringify(
    {
      name: 'quantum-next-smoke',
      private: true,
      scripts: { build: 'next build' },
      dependencies: {
        '@nearform/quantum': `file:./${tarball}`,
        next: process.env.NEXT_VERSION ?? 'latest',
        react: '^19',
        'react-dom': '^19'
      }
    },
    null,
    2
  )
)

mkdirSync(join(app, 'app'))

writeFileSync(
  join(app, 'app/layout.jsx'),
  `import { themeInitScript } from '@nearform/quantum'

export default function RootLayout({ children }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body>{children}</body>
    </html>
  )
}
`
)

writeFileSync(
  join(app, 'app/page.jsx'),
  `import {
  Avatar,
  BackLink,
  Badge,
  Button,
  CheckboxGroup,
  CheckboxGroupItem,
  FormGroup,
  HeroButton,
  Input,
  Link,
  Password,
  Slider,
  Stepper,
  StepperItem,
  StepsIndicator,
  ThemeToggle
} from '@nearform/quantum'

export default function Page() {
  return (
    <main>
      <Badge>Server rendered</Badge>
      <Button>Button</Button>
      <HeroButton>Hero</HeroButton>
      <BackLink href="/">Back</BackLink>
      <Avatar name="Ada Lovelace" />
      <Link href="/">Link</Link>
      <FormGroup>
        <Input aria-label="Name" />
        <Password aria-label="Password" />
      </FormGroup>
      <CheckboxGroup aria-label="Options">
        <CheckboxGroupItem value="a" label="A" />
      </CheckboxGroup>
      <Slider aria-label="Volume" defaultValue={[50]} />
      <Stepper>
        <StepperItem title="First" />
      </Stepper>
      <StepsIndicator length={3} selectedIndex={1} />
      <ThemeToggle />
    </main>
  )
}
`
)

run(['install', '--no-audit', '--no-fund'], app)
run(['run', 'build'], app)
console.log(`\nNext.js server import smoke test passed in ${app}`)
