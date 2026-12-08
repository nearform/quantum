import { useId, useState } from 'react'
import { BsGithub, BsGlobe } from 'react-icons/bs'
import {
  WebsiteHeader,
  WebsiteHeaderLogo,
  WebsiteHeaderNav,
  WebsiteHeaderLink,
  WebsiteHeaderActions,
  WebsiteHeaderMenuButton,
  WebsiteHeaderMobileMenu
} from '@/index'
import { Button, IconButton } from '@/index'

const Logo = () => (
  <span className="inline-flex items-center gap-0.5">
    <svg width="18" height="16" viewBox="0 0 18 16" aria-hidden="true">
      <path
        d="M5 0h13l-1 3H4z M3 6.5h13l-1 3H2z M1 13h13l-1 3H0z"
        fill="#5850EC"
      />
    </svg>
    <span className="text-2xl font-bold italic leading-none tracking-tight">
      Initium
    </span>
  </span>
)

export const WebsiteHeaderDemo = ({
  linkMenu = true
}: {
  linkMenu?: boolean
}) => {
  const [menuOpen, setMenuOpen] = useState(false)
  const generatedId = useId()
  const menuId = linkMenu ? generatedId : undefined
  return (
    <div className="w-full">
      <WebsiteHeader>
        <WebsiteHeaderLogo href="#example">
          <Logo />
        </WebsiteHeaderLogo>

        <WebsiteHeaderNav aria-label="Main">
          <WebsiteHeaderLink href="#example" active>
            Docs
          </WebsiteHeaderLink>
          <WebsiteHeaderLink href="#example">Link 1</WebsiteHeaderLink>
        </WebsiteHeaderNav>

        <WebsiteHeaderActions>
          <a
            href="#example"
            aria-label="GitHub"
            className="flex text-foreground no-underline dark:text-foreground-dark"
          >
            <BsGithub size={20} />
          </a>
          <span className="inline-flex items-center rounded border border-border-subtle dark:border-border-subtle-dark px-2 py-0.5 text-xs font-medium text-foreground-subtle dark:text-foreground-muted-dark">
            npm
          </span>
          <Button size="sm">Get started</Button>
        </WebsiteHeaderActions>

        <WebsiteHeaderMenuButton
          open={menuOpen}
          onOpenChange={setMenuOpen}
          menuId={menuId}
        />
      </WebsiteHeader>

      <WebsiteHeaderMobileMenu
        id={menuId}
        open={menuOpen}
        onOpenChange={setMenuOpen}
      >
        <WebsiteHeaderLink href="#example" active>
          Docs
        </WebsiteHeaderLink>
        <WebsiteHeaderLink href="#example">Link 1</WebsiteHeaderLink>
        <div className="flex items-center gap-2 pt-2">
          <a
            href="#example"
            aria-label="GitHub"
            className="flex text-foreground no-underline dark:text-foreground-dark"
          >
            <BsGithub size={20} />
          </a>
          <span className="inline-flex items-center rounded border border-border-subtle dark:border-border-subtle-dark px-2 py-0.5 text-xs font-medium text-foreground-subtle dark:text-foreground-muted-dark">
            npm
          </span>
          <Button size="sm">Get started</Button>
        </div>
      </WebsiteHeaderMobileMenu>
    </div>
  )
}

export const WebsiteHeaderWithoutMobileMenuDemo = () => (
  <div className="w-full">
    <WebsiteHeader>
      <WebsiteHeaderLogo href="#example">
        <Logo />
      </WebsiteHeaderLogo>

      <WebsiteHeaderActions collapse={false}>
        <IconButton
          variant="tertiary"
          size="sm"
          icon={<BsGlobe />}
          label="Change language"
        />
        <a
          href="#example"
          aria-label="GitHub"
          className="flex text-foreground no-underline dark:text-foreground-dark"
        >
          <BsGithub size={20} />
        </a>
      </WebsiteHeaderActions>
    </WebsiteHeader>
  </div>
)
