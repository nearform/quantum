import { useId, useState } from 'react'
import { BsBell, BsGlobe, BsSearch } from 'react-icons/bs'
import {
  AppHeader,
  AppHeaderLogo,
  AppHeaderNav,
  AppHeaderLink,
  AppHeaderActions,
  AppHeaderMenuButton,
  AppHeaderMobileMenu,
  Avatar,
  IconButton
} from '@/index'

const Logo = () => (
  <span className="inline-flex items-center gap-1.5">
    <svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true">
      <rect width="20" height="20" rx="4" fill="#5850EC" />
      <path d="M6 6h8v2H6zM6 9h8v2H6zM6 12h5v2H6z" fill="white" />
    </svg>
    <span className="text-sm font-semibold">Acme App</span>
  </span>
)

export const AppHeaderDemo = ({
  linkMenu = true,
  defaultOpen = false
}: {
  linkMenu?: boolean
  defaultOpen?: boolean
}) => {
  const [menuOpen, setMenuOpen] = useState(defaultOpen)
  const generatedId = useId()
  const menuId = linkMenu ? generatedId : undefined
  return (
    <div className="w-full">
      <AppHeader>
        <AppHeaderLogo href="#">
          <Logo />
        </AppHeaderLogo>

        <AppHeaderNav aria-label="Main">
          <AppHeaderLink href="#" active>
            Dashboard
          </AppHeaderLink>
          <AppHeaderLink href="#">Projects</AppHeaderLink>
          <AppHeaderLink href="#">Settings</AppHeaderLink>
        </AppHeaderNav>

        <AppHeaderActions>
          <IconButton
            variant="tertiary"
            size="sm"
            icon={<BsSearch />}
            label="Search"
          />
          <IconButton
            variant="tertiary"
            size="sm"
            icon={<BsBell />}
            label="Notifications"
          />
          <Avatar size="sm" name="Jane Doe" aria-label="User avatar" />
        </AppHeaderActions>

        <AppHeaderMenuButton
          open={menuOpen}
          onOpenChange={setMenuOpen}
          menuId={menuId}
        />
      </AppHeader>

      <AppHeaderMobileMenu
        id={menuId}
        open={menuOpen}
        onOpenChange={setMenuOpen}
      >
        <AppHeaderLink href="#" active>
          Dashboard
        </AppHeaderLink>
        <AppHeaderLink href="#">Projects</AppHeaderLink>
        <AppHeaderLink href="#">Settings</AppHeaderLink>
        <div className="flex items-center gap-2 pt-2">
          <IconButton
            variant="tertiary"
            size="sm"
            icon={<BsSearch />}
            label="Search"
          />
          <IconButton
            variant="tertiary"
            size="sm"
            icon={<BsBell />}
            label="Notifications"
          />
          <Avatar size="sm" name="Jane Doe" aria-label="User avatar" />
        </div>
      </AppHeaderMobileMenu>
    </div>
  )
}

export const AppHeaderWithoutMobileMenuDemo = () => (
  <div className="w-full">
    <AppHeader>
      <AppHeaderLogo href="#">
        <Logo />
      </AppHeaderLogo>

      <AppHeaderActions collapse={false}>
        <IconButton
          variant="tertiary"
          size="sm"
          icon={<BsGlobe />}
          label="Change language"
        />
        <IconButton
          variant="tertiary"
          size="sm"
          icon={<BsBell />}
          label="Notifications"
        />
      </AppHeaderActions>
    </AppHeader>
  </div>
)

export const AppHeaderTwoUnpairedMenusDemo = ({
  secondOpen = false
}: {
  secondOpen?: boolean
} = {}) => (
  <>
    <section aria-label="First">
      <AppHeaderDemo linkMenu={false} />
    </section>
    <section aria-label="Second">
      <AppHeaderDemo linkMenu={false} defaultOpen={secondOpen} />
    </section>
  </>
)
