"use client";

import {
  MobileNav,
  MobileNavHeader,
  MobileNavMenu,
  MobileNavToggle,
  NavBody,
  NavItems,
  Navbar,
  NavbarButton
} from "@/components/ui/resizable-navbar";
import { useState } from "react";

const navItems = [
  { name: "Home", link: "#top" },
  { name: "Featured", link: "#featured" },
  { name: "Projects", link: "#projects" },
  { name: "Contact", link: "#contact" }
];

type SiteNavbarProps = {
  viewerHref: string;
};

export function SiteNavbar({ viewerHref: _viewerHref }: SiteNavbarProps) {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  return (
    <Navbar>
      <NavBody>
        <a href="#top" className="navbar-wordmark" aria-label="Berl View home">
          BERL VIEW
        </a>
        <NavItems items={navItems} />
        <div className="relative z-20 flex items-center gap-3">
          <NavbarButton
            href="#contact"
            variant="gradient"
            className="navbar-create-button"
          >
            Create a model
          </NavbarButton>
        </div>
      </NavBody>

      <MobileNav>
        <MobileNavHeader>
          <a href="#top" className="navbar-wordmark" aria-label="Berl View home">
            BERL VIEW
          </a>
          <MobileNavToggle
            isOpen={isMobileMenuOpen}
            onClick={() => setIsMobileMenuOpen((value) => !value)}
          />
        </MobileNavHeader>

        <MobileNavMenu
          isOpen={isMobileMenuOpen}
          onClose={() => setIsMobileMenuOpen(false)}
        >
          {navItems.map((item) => (
            <a
              key={item.name}
              href={item.link}
              onClick={() => setIsMobileMenuOpen(false)}
              className="w-full rounded-full px-2 py-2 text-[0.98rem] font-semibold text-[color:var(--text-soft)] transition-colors duration-200 hover:text-[color:var(--text)]"
            >
              {item.name}
            </a>
          ))}
          <div className="flex w-full flex-col gap-3 pt-2">
            <NavbarButton
              href="#contact"
              onClick={() => setIsMobileMenuOpen(false)}
              variant="gradient"
              className="w-full navbar-create-button"
            >
              Create a model
            </NavbarButton>
            <NavbarButton
              href="#contact"
              onClick={() => setIsMobileMenuOpen(false)}
              variant="secondary"
              className="w-full"
            >
              Contact
            </NavbarButton>
          </div>
        </MobileNavMenu>
      </MobileNav>
    </Navbar>
  );
}
