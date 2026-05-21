"use client";

import {
  MobileNav,
  MobileNavHeader,
  MobileNavMenu,
  MobileNavToggle,
  NavBody,
  NavItems,
  Navbar,
  NavbarButton,
  NavbarLogo
} from "@/components/ui/resizable-navbar";
import { useState } from "react";

export default function NavbarDemo() {
  const navItems = [
    {
      name: "Features",
      link: "#features"
    },
    {
      name: "Pricing",
      link: "#pricing"
    },
    {
      name: "Contact",
      link: "#contact"
    }
  ];

  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  return (
    <div className="relative w-full">
      <Navbar>
        <NavBody>
          <NavbarLogo />
          <NavItems items={navItems} />
          <div className="relative z-20 flex items-center gap-4">
            <NavbarButton variant="secondary">Login</NavbarButton>
            <NavbarButton variant="primary">Book a call</NavbarButton>
          </div>
        </NavBody>

        <MobileNav>
          <MobileNavHeader>
            <NavbarLogo />
            <MobileNavToggle
              isOpen={isMobileMenuOpen}
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            />
          </MobileNavHeader>

          <MobileNavMenu
            isOpen={isMobileMenuOpen}
            onClose={() => setIsMobileMenuOpen(false)}
          >
            {navItems.map((item, idx) => (
              <a
                key={`mobile-link-${idx}`}
                href={item.link}
                onClick={() => setIsMobileMenuOpen(false)}
                className="relative text-[color:var(--text-soft)]"
              >
                <span className="block">{item.name}</span>
              </a>
            ))}
            <div className="flex w-full flex-col gap-4">
              <NavbarButton
                onClick={() => setIsMobileMenuOpen(false)}
                variant="primary"
                className="w-full"
              >
                Login
              </NavbarButton>
              <NavbarButton
                onClick={() => setIsMobileMenuOpen(false)}
                variant="primary"
                className="w-full"
              >
                Book a call
              </NavbarButton>
            </div>
          </MobileNavMenu>
        </MobileNav>
      </Navbar>
      <DummyContent />
    </div>
  );
}

const DummyContent = () => {
  return (
    <div className="container mx-auto grid gap-4 p-8 pt-24 md:grid-cols-4">
      {[
        {
          id: 1,
          title: "The",
          width: "md:col-span-1"
        },
        {
          id: 2,
          title: "First",
          width: "md:col-span-2"
        },
        {
          id: 3,
          title: "Rule",
          width: "md:col-span-1"
        },
        {
          id: 4,
          title: "Of",
          width: "md:col-span-3"
        },
        {
          id: 5,
          title: "F",
          width: "md:col-span-1"
        },
        {
          id: 6,
          title: "Club",
          width: "md:col-span-2"
        },
        {
          id: 7,
          title: "Is",
          width: "md:col-span-2"
        },
        {
          id: 8,
          title: "You",
          width: "md:col-span-1"
        },
        {
          id: 9,
          title: "Do NOT TALK about",
          width: "md:col-span-2"
        },
        {
          id: 10,
          title: "F Club",
          width: "md:col-span-1"
        }
      ].map((box) => (
        <div
          key={box.id}
          className={`${box.width} flex h-60 items-center justify-center rounded-lg bg-neutral-100 p-4 shadow-sm`}
        >
          <h2 className="text-xl font-medium">{box.title}</h2>
        </div>
      ))}
    </div>
  );
};
