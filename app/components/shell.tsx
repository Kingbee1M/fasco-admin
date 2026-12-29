
"use client";

import Image from "next/image";
import logo from "@/public/images/logo.png";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type React from "react";

type IconName =
  | "overview"
  | "create"
  | "products"
  | "collections"
  | "liked"
  | "saved"
  | "comments"
  | "ratings"
  | "colors"
  | "tags";

const groups: {
  title: string;
  items: { label: string; href: string; icon: IconName }[];
}[] = [
  {
    title: "GENERAL",
    items: [
      { label: "Overview", href: "/", icon: "overview" },
      { label: "Create product", href: "/products/create", icon: "create" },
      { label: "Products", href: "/products", icon: "products" },
      { label: "Collections", href: "/collections", icon: "collections" },
    ],
  },
  {
    title: "CUSTOMER ACTIVITY",
    items: [
      { label: "Liked products", href: "/liked-products", icon: "liked" },
      { label: "Saved products", href: "/saved-products", icon: "saved" },
      { label: "Product comments", href: "/comments", icon: "comments" },
      { label: "Product ratings", href: "/ratings", icon: "ratings" },
    ],
  },
  {
    title: "STORE SETTINGS",
    items: [
      { label: "Color palette", href: "/colors", icon: "colors" },
      { label: "Tags", href: "/tags", icon: "tags" },
    ],
  },
];

function NavIcon({ name }: { name: IconName }) {
  const common = {
    width: 19,
    height: 19,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.6,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
  };

  switch (name) {
    case "overview":
      return (
        <svg {...common}>
          <rect x="3.5" y="3.5" width="7" height="7" rx="1" />
          <rect x="13.5" y="3.5" width="7" height="7" rx="1" />
          <rect x="3.5" y="13.5" width="7" height="7" rx="1" />
          <rect x="13.5" y="13.5" width="7" height="7" rx="1" />
        </svg>
      );

    case "create":
      return (
        <svg {...common}>
          <path d="M12 5v14M5 12h14" />
        </svg>
      );

    case "products":
      return (
        <svg {...common}>
          <path d="m12 3 9 5-9 5-9-5 9-5Z" />
          <path d="m3 8 9 5 9-5M3 8v9l9 5 9-5V8" />
          <path d="M12 13v9" />
        </svg>
      );

    case "collections":
      return (
        <svg {...common}>
          <path d="m12 3 9 5-9 5-9-5 9-5Z" />
          <path d="m3 12 9 5 9-5M3 16l9 5 9-5" />
        </svg>
      );

    case "liked":
      return (
        <svg {...common}>
          <path d="M20.8 8.5c0 4.5-8.8 11-8.8 11s-8.8-6.5-8.8-11a4.5 4.5 0 0 1 8.8-1.2 4.5 4.5 0 0 1 8.8 1.2Z" />
        </svg>
      );

    case "saved":
      return (
        <svg {...common}>
          <path d="M6 4.5A1.5 1.5 0 0 1 7.5 3h9A1.5 1.5 0 0 1 18 4.5V21l-6-4-6 4V4.5Z" />
        </svg>
      );

    case "comments":
      return (
        <svg {...common}>
          <path d="M21 11.5a8.4 8.4 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.4 8.4 0 0 1-3.8-.9L3 21l1.9-5.7a8.4 8.4 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.4 8.4 0 0 1 3.8-.9h.5a8.5 8.5 0 0 1 8 8v.5Z" />
        </svg>
      );

    case "ratings":
      return (
        <svg {...common}>
          <path d="m12 3 2.8 5.7 6.2.9-4.5 4.4 1.1 6.2-5.6-3-5.6 3 1.1-6.2L3 9.6l6.2-.9L12 3Z" />
        </svg>
      );

    case "colors":
      return (
        <svg {...common}>
          <path d="M12 3a9 9 0 1 0 0 18h1.2a2 2 0 0 0 1.5-3.3 1.5 1.5 0 0 1 1.1-2.5H18a3 3 0 0 0 3-3 9 9 0 0 0-9-9Z" />
          <circle cx="7.5" cy="10" r="1" fill="currentColor" />
          <circle cx="11" cy="6.5" r="1" fill="currentColor" />
          <circle cx="16" cy="8" r="1" fill="currentColor" />
        </svg>
      );
    case "tags":
      return (
        <svg {...common}>
          <path d="M20.6 13.4 13.4 20.6a2 2 0 0 1-2.8 0L3.4 13.4a2 2 0 0 1-.6-1.4V4.5A1.5 1.5 0 0 1 4.3 3h7.5a2 2 0 0 1 1.4.6l7.4 7a2 2 0 0 1 0 2.8Z" />
          <circle cx="7.5" cy="7.5" r="1.2" />
        </svg>
      );
  }
}

export default function Shell({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();

  const items = groups.flatMap((group) => group.items);

  const activeItem =
    items.find((item) => item.href === pathname) ??
    items
      .filter(
        (item) =>
          item.href !== "/" && pathname.startsWith(`${item.href}/`)
      )
      .sort((a, b) => b.href.length - a.href.length)[0];

  const title = activeItem?.label ?? "Overview";

  return (
    <div className="flex min-h-screen bg-[#FAFAF9] text-[#171717]">

      {/* SIDEBAR */}
      <aside className="sticky top-0 flex h-screen w-[250px] shrink-0 flex-col border-r border-gray-200 bg-white max-md:hidden">

        {/* BRAND */}
        <div className="flex h-[88px] items-center border-b border-gray-100 px-7">
          <Link href="/" className="block">
            <Image
              src={logo}
              alt="FASCO"
              width={125}
              height={55}
              priority
              className="h-auto w-28.75 object-contain object-left"
            />
          </Link>
        </div>


        {/* NAVIGATION */}
        <nav className="flex-1 space-y-8 overflow-y-auto px-4 pb-6 pt-8">
          {groups.map((group) => (
            <div key={group.title}>
              <p className="mb-3 px-3 text-[10px] font-semibold tracking-[0.16em] text-gray-400">
                {group.title}
              </p>

              <div className="space-y-1">
                {group.items.map((item) => {
                  const isActive = activeItem?.href === item.href;

                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      aria-current={isActive ? "page" : undefined}
                      className={`group relative flex h-10 items-center gap-3 rounded-md px-3 text-[13px] transition-colors duration-150 ${
                        isActive
                          ? "bg-[#F7F5EF] font-semibold text-[#171717]"
                          : "font-medium text-gray-500 hover:bg-gray-50 hover:text-[#171717]"
                      }`}
                    >
                      {isActive && (
                        <span className="absolute bottom-2 left-0 top-2 w-[3px] rounded-r-full bg-accent" />
                      )}

                      <span
                        className={`flex shrink-0 items-center justify-center ${
                          isActive
                            ? "text-[#171717]"
                            : "text-gray-400 group-hover:text-[#171717]"
                        }`}
                      >
                        <NavIcon name={item.icon} />
                      </span>

                      <span className="flex-1">{item.label}</span>

                      {item.label === "Product comments" && (
                        <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-[#F2F0E9] px-1.5 text-[10px] font-semibold text-gray-600">
                          6
                        </span>
                      )}
                    </Link>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>

        {/* SIDEBAR FOOTER */}
        <div className="border-t border-gray-100 p-4">
          <button
            type="button"
            className="flex w-full items-center gap-3 rounded-lg p-2 text-left transition hover:bg-gray-50"
          >
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#EAE7DF] text-xs font-semibold text-[#171717]">
              JD
            </div>

            <div className="min-w-0 flex-1">
              <p className="truncate text-xs font-semibold text-[#171717]">
                Jamie Davis
              </p>
              <p className="mt-0.5 truncate text-[10px] text-gray-400">
                Store administrator
              </p>
            </div>

            <span className="text-lg leading-none text-gray-400">···</span>
          </button>
        </div>
      </aside>

      {/* MAIN PANEL */}
      <main className="flex min-w-0 flex-1 flex-col">

        {/* TOPBAR */}
        <header className="sticky top-0 z-30 flex h-[72px] shrink-0 items-center justify-between border-b border-gray-200 bg-white/95 px-5 backdrop-blur-sm sm:px-8">

          {/* BREADCRUMB */}
          <div className="flex min-w-0 items-center gap-2 text-xs">
            <span className="hidden text-gray-400 sm:inline">
              Workspace
            </span>

            <span className="hidden text-gray-300 sm:inline">/</span>

            <span className="truncate font-semibold text-[#171717]">
              {title}
            </span>
          </div>

          {/* TOP ACTIONS */}
          <div className="flex shrink-0 items-center gap-4 sm:gap-5">

            <button
              type="button"
              aria-label="Notifications"
              className="relative flex h-9 w-9 items-center justify-center rounded-full text-gray-500 transition hover:bg-gray-100 hover:text-[#171717]"
            >
              <svg
                width="19"
                height="19"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.6"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9" />
                <path d="M10 21h4" />
              </svg>

              <span className="absolute right-2 top-2 h-1.5 w-1.5 rounded-full bg-accent ring-2 ring-white" />
            </button>

            <div className="h-7 w-px bg-gray-200" />

            <button
              type="button"
              className="flex items-center gap-2.5 rounded-full transition hover:opacity-75 sm:gap-3"
            >
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[#EAE7DF] text-[11px] font-semibold text-[#171717]">
                JD
              </div>

              <span className="hidden text-xs font-semibold text-[#171717] sm:inline">
                Jamie Davis
              </span>

              <svg
                width="13"
                height="13"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.7"
                className="text-gray-400"
              >
                <path d="m7 10 5 5 5-5" />
              </svg>
            </button>
          </div>
        </header>

        {/* PAGE CONTENT */}
        <div className="min-w-0 flex-1 p-4 sm:p-6 lg:p-8">
          {children}
        </div>
      </main>
    </div>
  );
}
