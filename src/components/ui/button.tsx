import * as React from "react";
import Link from "next/link";
import { cn } from "@/lib/utils";

type Variant = "primary" | "secondary" | "ghost" | "outline";
type Size = "sm" | "md" | "lg";

const variantClass: Record<Variant, string> = {
  primary:
    "bg-rouge text-white hover:bg-rouge-deep shadow-sm",
  secondary:
    "bg-ink text-paper hover:bg-ink-soft",
  ghost:
    "bg-transparent text-ink hover:bg-paper-deep",
  outline:
    "border border-line bg-white text-ink hover:bg-paper-deep",
};

const sizeClass: Record<Size, string> = {
  sm: "text-sm px-3 py-1.5 rounded-md",
  md: "text-base px-5 py-2.5 rounded-md",
  lg: "text-lg px-7 py-3.5 rounded-md",
};

type BaseProps = {
  variant?: Variant;
  size?: Size;
  className?: string;
  children: React.ReactNode;
};

type ButtonAsButton = BaseProps &
  React.ButtonHTMLAttributes<HTMLButtonElement> & { href?: undefined };
type ButtonAsLink = BaseProps & { href: string };
type ButtonProps = ButtonAsButton | ButtonAsLink;

export function Button(props: ButtonProps) {
  const { variant = "primary", size = "md", className, children } = props;
  const classes = cn(
    "inline-flex items-center justify-center font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rouge/40 disabled:opacity-50 disabled:pointer-events-none",
    variantClass[variant],
    sizeClass[size],
    className,
  );

  if ("href" in props && props.href) {
    return (
      <Link href={props.href} className={classes}>
        {children}
      </Link>
    );
  }
  const { variant: _v, size: _s, className: _c, children: _ch, ...rest } =
    props as ButtonAsButton;
  return (
    <button className={classes} {...rest}>
      {children}
    </button>
  );
}
