import { OpenSourceIcon } from '@/assets'
import {
  WebsiteFooter,
  FooterStatement,
  LinkColumn,
  LinkRow,
  type WebsiteFooterProps
} from '@/index'

interface Props extends WebsiteFooterProps {
  variant: 'standard' | 'complex' | 'small'
}

const WebsiteFooterStandard = () => {
  return (
    <WebsiteFooter size="standard">
      <FooterStatement>
        <OpenSourceIcon className="h-[24px] w-[24px]" />
        Quantum is an open source community project
      </FooterStatement>
      <LinkRow>
        <LinkColumn title="Social Media">
          <a href="#example">Twitter/X</a>
          <a href="#example">Facebook</a>
          <a href="#example">Instagram</a>
        </LinkColumn>
        <LinkColumn title="Our Website">
          <a href="#example">Homepage</a>
          <a href="#example">About us</a>
        </LinkColumn>
        <LinkColumn title="Your Account">
          <a href="#example">Manage Your Account</a>
          <a href="#example">Privacy</a>
          <a href="#example">Log Out</a>
        </LinkColumn>
        <LinkColumn title="About us">
          <a href="#example">About us</a>
          <a href="#example">Security</a>
          <a href="#example">Accessibility</a>
        </LinkColumn>
      </LinkRow>
      <FooterStatement size="sm">Copyright © 2023 Nearform.</FooterStatement>
    </WebsiteFooter>
  )
}

const WebsiteFooterComplex = () => {
  return (
    <WebsiteFooter size="standard">
      <FooterStatement>
        <OpenSourceIcon className="h-[24px] w-[24px]" />
        Quantum is an open source community project
      </FooterStatement>
      <LinkRow>
        <LinkColumn size="md" title="Social Media">
          <a href="#example">Twitter/X</a>
          <a href="#example">Facebook</a>
          <a href="#example">Instagram</a>
        </LinkColumn>
        <LinkColumn size="md" title="Our Website">
          <a href="#example">Homepage</a>
          <a href="#example">About us</a>
        </LinkColumn>
        <LinkColumn size="md" title="Your Account">
          <a href="#example">Manage Your Account</a>
          <a href="#example">Privacy</a>
          <a href="#example">Log Out</a>
        </LinkColumn>
        <LinkColumn size="md" title="About us">
          <a href="#example">About us</a>
          <a href="#example">Security</a>
          <a href="#example">Accessibility</a>
        </LinkColumn>
        <LinkColumn size="md" title="Link Column 1">
          <a href="#example">Link 1</a>
          <a href="#example">Link 2</a>
          <a href="#example">Link 3</a>
        </LinkColumn>
        <LinkColumn size="md" title="Link Column 2">
          <a href="#example">Link 1</a>
          <a href="#example">Link 2</a>
          <a href="#example">Link 3</a>
        </LinkColumn>
      </LinkRow>
      <FooterStatement size="sm">Copyright © 2023 Nearform.</FooterStatement>
    </WebsiteFooter>
  )
}
const WebsiteFooterSmall = () => {
  return (
    <WebsiteFooter size="sm">
      <FooterStatement size="sm">
        <OpenSourceIcon className="h-[24px] w-[24px]" />
        Quantum is an open source community project
      </FooterStatement>
      <LinkRow>
        <LinkColumn size="sm" title="Social Media">
          <a href="#example">Twitter/X</a>
          <a href="#example">Facebook</a>
          <a href="#example">Instagram</a>
        </LinkColumn>
        <LinkColumn size="sm" title="Our Website">
          <a href="#example">Homepage</a>
          <a href="#example">About us</a>
        </LinkColumn>
        <LinkColumn size="sm" title="Your Account">
          <a href="#example">Manage Your Account</a>
          <a href="#example">Privacy</a>
          <a href="#example">Log Out</a>
        </LinkColumn>
        <LinkColumn size="sm" title="About us">
          <a href="#example">About us</a>
          <a href="#example">Security</a>
          <a href="#example">Accessibility</a>
        </LinkColumn>
      </LinkRow>
      <FooterStatement size="sm">Copyright © 2023 Nearform.</FooterStatement>
    </WebsiteFooter>
  )
}

export const WebsiteFooterDemo = ({ variant }: Props) => {
  return (
    <>
      {variant === 'standard' && <WebsiteFooterStandard />}
      {variant === 'complex' && <WebsiteFooterComplex />}
      {variant === 'small' && <WebsiteFooterSmall />}
    </>
  )
}
