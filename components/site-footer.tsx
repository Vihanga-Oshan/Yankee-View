"use client";

import {
  IconBrandGithub,
  IconBrandLinkedin,
  IconBrandX,
  IconMail
} from "@tabler/icons-react";
import { motion, useScroll, useTransform } from "motion/react";
import { useRef } from "react";

const footerLinks = [
  { label: "Featured", href: "#featured" },
  { label: "Projects", href: "#projects" },
  { label: "Process", href: "#process" },
  { label: "Contact", href: "#contact" }
];

const socialLinks = [
  {
    label: "LinkedIn",
    href: "https://www.linkedin.com/",
    icon: IconBrandLinkedin
  },
  {
    label: "X",
    href: "https://x.com/",
    icon: IconBrandX
  },
  {
    label: "Email",
    href: "mailto:hello@berl.dev?subject=Berl%20View%20Inquiry",
    icon: IconMail
  },
  {
    label: "GitHub",
    href: "https://github.com/",
    icon: IconBrandGithub
  }
];

export function SiteFooter() {
  const footerRef = useRef<HTMLElement | null>(null);
  const { scrollYProgress } = useScroll({
    target: footerRef,
    offset: ["start end", "end start"]
  });
  const wordmarkY = useTransform(scrollYProgress, [0, 1], [60, -40]);

  return (
    <footer ref={footerRef} className="site-footer">
      <div className="site-footer__shell">
        <motion.div
          className="site-footer__wordmark"
          aria-hidden="true"
          style={{ y: wordmarkY }}
        >
          Berl View
        </motion.div>

        <nav className="site-footer__nav" aria-label="Footer navigation">
          {footerLinks.map((link) => (
            <a key={link.label} href={link.href}>
              {link.label}
            </a>
          ))}
        </nav>

        <div className="site-footer__socials" aria-label="Social links">
          {socialLinks.map((link) => {
            const Icon = link.icon;

            return (
              <a
                key={link.label}
                href={link.href}
                aria-label={link.label}
                target={link.href.startsWith("http") ? "_blank" : undefined}
                rel={link.href.startsWith("http") ? "noreferrer" : undefined}
              >
                <Icon size={18} stroke={1.8} />
              </a>
            );
          })}
        </div>

        <p className="site-footer__copyright">
          &copy; 2026 <span>Berl View</span> All rights reserved.
        </p>
      </div>
    </footer>
  );
}
