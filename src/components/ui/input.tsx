import * as React from "react";
import { cn } from "@/lib/utils";

export const Input = React.forwardRef<
  HTMLInputElement,
  React.InputHTMLAttributes<HTMLInputElement>
>(function Input({ className, ...props }, ref) {
  return (
    <input
      ref={ref}
      className={cn(
        "w-full px-3 py-2 rounded-md border border-line bg-white text-ink",
        "placeholder:text-ink-soft/60",
        "focus:outline-none focus:ring-2 focus:ring-rouge/30 focus:border-rouge",
        "disabled:opacity-50 disabled:bg-paper-deep",
        className,
      )}
      {...props}
    />
  );
});

export const Textarea = React.forwardRef<
  HTMLTextAreaElement,
  React.TextareaHTMLAttributes<HTMLTextAreaElement>
>(function Textarea({ className, ...props }, ref) {
  return (
    <textarea
      ref={ref}
      className={cn(
        "w-full px-3 py-2 rounded-md border border-line bg-white text-ink",
        "placeholder:text-ink-soft/60",
        "focus:outline-none focus:ring-2 focus:ring-rouge/30 focus:border-rouge",
        "min-h-[6rem]",
        className,
      )}
      {...props}
    />
  );
});

export const Select = React.forwardRef<
  HTMLSelectElement,
  React.SelectHTMLAttributes<HTMLSelectElement>
>(function Select({ className, children, ...props }, ref) {
  return (
    <select
      ref={ref}
      className={cn(
        "w-full px-3 py-2 rounded-md border border-line bg-white text-ink",
        "focus:outline-none focus:ring-2 focus:ring-rouge/30 focus:border-rouge",
        className,
      )}
      {...props}
    >
      {children}
    </select>
  );
});

export function Label({
  className,
  children,
  ...props
}: React.LabelHTMLAttributes<HTMLLabelElement>) {
  return (
    <label
      className={cn("text-sm font-medium text-ink mb-1.5 block", className)}
      {...props}
    >
      {children}
    </label>
  );
}
