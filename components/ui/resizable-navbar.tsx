"use client";

import { cn } from "@/lib/utils";
import { IconMenu2, IconX } from "@tabler/icons-react";
import {
  AnimatePresence,
  motion,
  useMotionValueEvent,
  useScroll
} from "motion/react";
import React, { useRef, useState } from "react";

interface NavbarProps {
  children: React.ReactNode;
  className?: string;
}

interface NavBodyProps {
  children: React.ReactNode;
  className?: string;
  visible?: boolean;
}

interface NavItemsProps {
  items: {
    name: string;
    link: string;
  }[];
  className?: string;
  onItemClick?: () => void;
}

interface MobileNavProps {
  children: React.ReactNode;
  className?: string;
  visible?: boolean;
}

interface MobileNavHeaderProps {
  children: React.ReactNode;
  className?: string;
}

interface MobileNavMenuProps {
  children: React.ReactNode;
  className?: string;
  isOpen: boolean;
  onClose: () => void;
}

export const Navbar = ({ children, className }: NavbarProps) => {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollY } = useScroll({
    target: ref,
    offset: ["start start", "end start"]
  });
  const [visible, setVisible] = useState(false);

  useMotionValueEvent(scrollY, "change", (latest) => {
    setVisible(latest > 100);
  });

  return (
    <motion.div
      ref={ref}
      className={cn("fixed inset-x-0 top-4 z-50 w-full px-4", className)}
    >
      {React.Children.map(children, (child) =>
        React.isValidElement(child)
          ? React.cloneElement(
              child as React.ReactElement<{ visible?: boolean }>,
              { visible }
            )
          : child
      )}
    </motion.div>
  );
};

export const NavBody = ({ children, className, visible }: NavBodyProps) => {
  return (
    <motion.div
      animate={{
        backdropFilter: visible ? "blur(14px)" : "blur(8px)",
        boxShadow: visible
          ? "0 18px 44px rgba(16, 24, 40, 0.16), 0 1px 0 rgba(255, 255, 255, 0.6) inset"
          : "0 14px 34px rgba(16, 24, 40, 0.12), 0 1px 0 rgba(255, 255, 255, 0.52) inset",
        width: visible
          ? "min(56rem, calc(100vw - 8rem))"
          : "min(80rem, calc(100vw - 2rem))",
        y: visible ? 4 : 0
      }}
      transition={{
        type: "spring",
        stiffness: 190,
        damping: 28
      }}
      className={cn(
        "relative z-[60] mx-auto hidden min-h-[4.2rem] w-full flex-row items-center justify-between rounded-full border border-black/10 bg-[color:var(--nav-surface)] px-5 py-1.5 lg:flex",
        className
      )}
    >
      {children}
    </motion.div>
  );
};

export const NavItems = ({ items, className, onItemClick }: NavItemsProps) => {
  const [hovered, setHovered] = useState<number | null>(null);

  return (
    <motion.div
      onMouseLeave={() => setHovered(null)}
      className={cn(
        "absolute inset-0 hidden flex-1 flex-row items-center justify-center gap-1 text-sm font-semibold text-[color:var(--text-soft)] lg:flex",
        className
      )}
    >
      {items.map((item, idx) => (
        <a
          key={`link-${idx}`}
          href={item.link}
          onClick={onItemClick}
          onMouseEnter={() => setHovered(idx)}
          className="relative rounded-full px-3.5 py-2 text-[0.92rem] text-[color:var(--text-soft)] transition-colors duration-200 hover:text-[color:var(--text)]"
        >
          {hovered === idx && (
            <motion.div
              layoutId="hovered-nav-pill"
              className="absolute inset-0 rounded-full bg-white/85 shadow-[0_8px_24px_rgba(15,23,42,0.08)]"
            />
          )}
          <span className="relative z-20">{item.name}</span>
        </a>
      ))}
    </motion.div>
  );
};

export const MobileNav = ({ children, className, visible }: MobileNavProps) => {
  return (
    <motion.div
      animate={{
        backdropFilter: visible ? "blur(14px)" : "blur(8px)",
        boxShadow: visible
          ? "0 18px 44px rgba(16, 24, 40, 0.16), 0 1px 0 rgba(255, 255, 255, 0.6) inset"
          : "0 14px 34px rgba(16, 24, 40, 0.12), 0 1px 0 rgba(255, 255, 255, 0.52) inset",
        width: visible ? "calc(100vw - 1.5rem)" : "calc(100vw - 1rem)",
        y: visible ? 4 : 0
      }}
      transition={{
        type: "spring",
        stiffness: 190,
        damping: 28
      }}
      className={cn(
        "relative z-50 mx-auto flex w-full max-w-[calc(100vw-1rem)] flex-col rounded-[1.5rem] border border-black/10 bg-[color:var(--nav-surface)] px-4 py-2 lg:hidden",
        className
      )}
    >
      {children}
    </motion.div>
  );
};

export const MobileNavHeader = ({
  children,
  className
}: MobileNavHeaderProps) => {
  return (
    <div className={cn("flex w-full items-center justify-between", className)}>
      {children}
    </div>
  );
};

export const MobileNavMenu = ({
  children,
  className,
  isOpen
}: MobileNavMenuProps) => {
  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          className={cn(
            "absolute inset-x-0 top-[calc(100%+0.75rem)] z-50 flex w-full flex-col gap-4 rounded-[1.5rem] border border-black/10 bg-white/96 px-5 py-6 shadow-[0_24px_52px_rgba(0,0,0,0.10)]",
            className
          )}
        >
          {children}
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export const MobileNavToggle = ({
  isOpen,
  onClick
}: {
  isOpen: boolean;
  onClick: () => void;
}) => {
  return (
    <button
      type="button"
      onClick={onClick}
      className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-black/8 bg-white/80 text-[color:var(--text)] transition-transform duration-200 hover:-translate-y-0.5"
      aria-label={isOpen ? "Close menu" : "Open menu"}
    >
      {isOpen ? <IconX size={20} /> : <IconMenu2 size={20} />}
    </button>
  );
};

export const NavbarLogo = () => {
  return (
    <a href="#top" className="brand-mark relative z-20 shrink-0">
      <span className="brand-mark__icon" aria-hidden="true" />
      <span className="brand-mark__text">BERL VIEW</span>
    </a>
  );
};

export const NavbarButton = ({
  href,
  as: Tag = "a",
  children,
  className,
  variant = "primary",
  ...props
}: {
  href?: string;
  as?: React.ElementType;
  children: React.ReactNode;
  className?: string;
  variant?: "primary" | "secondary" | "dark" | "gradient";
} & (
  | React.ComponentPropsWithoutRef<"a">
  | React.ComponentPropsWithoutRef<"button">
)) => {
  const baseStyles =
    "inline-flex min-h-9 items-center justify-center rounded-full px-4.5 text-[0.92rem] font-semibold transition duration-200 hover:-translate-y-0.5";

  const variantStyles = {
    primary:
      "bg-[color:var(--primary)] text-white shadow-[0_4px_20px_rgba(99,102,241,0.18)] hover:bg-[color:var(--primary-hover)]",
    secondary:
      "border border-black/8 bg-white/65 text-[color:var(--text)] backdrop-blur-md hover:bg-white/80",
    dark:
      "bg-[color:var(--text)] text-white shadow-[0_14px_30px_rgba(15,23,42,0.18)]",
    gradient:
      "bg-gradient-to-b from-[color:var(--secondary)] to-[color:var(--primary)] text-white shadow-[0_4px_20px_rgba(99,102,241,0.22)]"
  };

  return (
    <Tag
      href={href || undefined}
      className={cn(baseStyles, variantStyles[variant], className)}
      {...props}
    >
      {children}
    </Tag>
  );
};
