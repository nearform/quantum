import {
  AnchorMdx,
  CodeOrSourceMdx,
  HeadersMdx
} from '@storybook/addon-docs/blocks'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'

const STORYBOOK_URL = 'https://nearform.github.io/quantum/'

export const toStorybookLink = (href: string) =>
  href.startsWith(`${STORYBOOK_URL}?path=`)
    ? href.slice(STORYBOOK_URL.length)
    : href

export const MarkdownPage = ({ children }: { children: string }) => (
  <ReactMarkdown
    remarkPlugins={[remarkGfm]}
    skipHtml
    components={{
      a: ({ href = '', target = '', children: text }) => (
        <AnchorMdx href={toStorybookLink(href)} target={target}>
          {text}
        </AnchorMdx>
      ),
      code: CodeOrSourceMdx,
      ...HeadersMdx
    }}
  >
    {children}
  </ReactMarkdown>
)
