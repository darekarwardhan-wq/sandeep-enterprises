"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import type { MouseEvent } from "react";

const whatsappNumber = "919822193954";

const whatsappMessage = encodeURIComponent(
  "Hello SANDEEP ENTERPRISES, I found your website and would like to enquire about fabrication and erection work."
);

const whatsappLink = `https://wa.me/${whatsappNumber}?text=${whatsappMessage}`;

const navLinks = [
  { name: "Home", href: "/#home", section: "home" },
  { name: "About", href: "/#about", section: "about" },
  { name: "Services", href: "/#services", section: "services" },
  { name: "Projects", href: "/#projects", section: "projects" },
  { name: "Gallery", href: "/#gallery", section: "gallery" },
  { name: "Contact", href: "/#contact", section: "contact" },
];

export default function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [activeSection, setActiveSection] = useState("home");
  const [scrolled, setScrolled] = useState(false);

  // Detect the active section while scrolling.
  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);

      const marker = window.scrollY + 140;
      let currentSection = "home";

      for (const link of navLinks) {
        const section = document.getElementById(link.section);

        if (section && section.offsetTop <= marker) {
          currentSection = link.section;
        }
      }

      const atBottom =
        window.innerHeight + window.scrollY >=
        document.documentElement.scrollHeight - 5;

      if (atBottom) {
        currentSection = "contact";
      }

      setActiveSection(currentSection);
    };

    handleScroll();

    window.addEventListener("scroll", handleScroll, {
      passive: true,
    });

    window.addEventListener("resize", handleScroll);

    return () => {
      window.removeEventListener("scroll", handleScroll);
      window.removeEventListener("resize", handleScroll);
    };
  }, []);

  // Handle direct section links and browser navigation.
  useEffect(() => {
    const scrollToHash = () => {
      if (window.location.pathname !== "/") {
        return;
      }

      const sectionId = decodeURIComponent(
        window.location.hash.substring(1)
      );

      if (!sectionId) {
        setActiveSection("home");
        return;
      }

      const target = document.getElementById(sectionId);

      if (target) {
        setActiveSection(sectionId);

        target.scrollIntoView({
          behavior: "smooth",
          block: "start",
        });
      }
    };

    const timeout = window.setTimeout(scrollToHash, 300);

    window.addEventListener("popstate", scrollToHash);

    return () => {
      window.clearTimeout(timeout);
      window.removeEventListener("popstate", scrollToHash);
    };
  }, []);

  // Handle navigation clicks.
  function handleNavigation(
    event: MouseEvent<HTMLAnchorElement>,
    section: string
  ) {
    setMenuOpen(false);

    if (window.location.pathname !== "/") {
      return;
    }

    const target = document.getElementById(section);

    if (!target) {
      return;
    }

    event.preventDefault();

    const nextUrl = section === "home" ? "/" : `/#${section}`;

    window.history.pushState(null, "", nextUrl);

    setActiveSection(section);

    target.scrollIntoView({
      behavior: "smooth",
      block: "start",
    });
  }

  function closeMenu() {
    setMenuOpen(false);
  }

  return (
    <header
      className={`fixed left-0 right-0 top-0 z-50 border-b border-black/10 bg-white/95 backdrop-blur-xl transition-shadow duration-300 ${
        scrolled ? "shadow-md shadow-black/5" : "shadow-none"
      }`}
    >
      <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-3 sm:px-6 lg:px-8">
        {/* LOGO */}
        <Link
          href="/#home"
          onClick={(event) => handleNavigation(event, "home")}
          className="group flex shrink-0 items-center"
          aria-label="Sandeep Enterprises - Home"
        >
          <Image
            src="/images/logo.png"
            alt="Sandeep Enterprises"
            width={95}
            height={95}
            priority
            className="h-14 w-14 object-contain transition-transform duration-300 group-hover:scale-105 sm:h-16 sm:w-16"
          />

          <div className="ml-2 hidden sm:block">
            <div className="text-lg font-black tracking-[0.08em] text-[#111111]">
              SANDEEP
              <span className="text-orange-500"> ENTERPRISES</span>
            </div>

            <div className="mt-0.5 text-[8px] font-medium tracking-[0.30em] text-gray-500">
              FABRICATION • ERECTION
            </div>
          </div>
        </Link>

        {/* DESKTOP NAVIGATION */}
        <nav
          aria-label="Main navigation"
          className="hidden items-center gap-4 text-sm text-gray-700 lg:flex xl:gap-6"
        >
          {navLinks.map((link) => {
            const isActive = activeSection === link.section;

            return (
              <a
                key={link.name}
                href={link.href}
                onClick={(event) =>
                  handleNavigation(event, link.section)
                }
                aria-current={isActive ? "location" : undefined}
                className={`relative whitespace-nowrap py-2 font-medium transition-colors duration-200 hover:text-orange-500 ${
                  isActive ? "text-orange-500" : "text-gray-700"
                }`}
              >
                {link.name}

                <span
                  className={`absolute bottom-0 left-0 h-0.5 rounded-full bg-orange-500 transition-all duration-300 ${
                    isActive ? "w-full" : "w-0"
                  }`}
                />
              </a>
            );
          })}
        </nav>

        {/* DESKTOP WHATSAPP */}
        <a
          href={whatsappLink}
          target="_blank"
          rel="noopener noreferrer"
          className="premium-button hidden rounded-full bg-orange-500 px-5 py-2.5 text-sm font-bold text-black transition hover:bg-orange-400 lg:block"
        >
          WhatsApp Us
        </a>

        {/* MOBILE CONTROLS */}
        <div className="flex items-center gap-3 lg:hidden">
          <a
            href={whatsappLink}
            target="_blank"
            rel="noopener noreferrer"
            className="premium-button rounded-full bg-orange-500 px-4 py-2.5 text-xs font-bold text-black transition hover:bg-orange-400"
          >
            WhatsApp
          </a>

          <button
            type="button"
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            aria-expanded={menuOpen}
            aria-controls="mobile-navigation"
            onClick={() => setMenuOpen((previous) => !previous)}
            className="flex h-10 w-10 items-center justify-center rounded-full border border-black/10 text-[#111111] transition hover:border-orange-500 hover:text-orange-500"
          >
            <span className="text-xl" aria-hidden="true">
              {menuOpen ? "×" : "☰"}
            </span>
          </button>
        </div>
      </div>

      {/* MOBILE MENU */}
      <div
        id="mobile-navigation"
        className={`overflow-hidden border-t border-black/10 bg-white transition-all duration-300 ease-in-out lg:hidden ${
          menuOpen
            ? "max-h-[85vh] overflow-y-auto opacity-100"
            : "pointer-events-none max-h-0 border-t-0 opacity-0"
        }`}
        aria-hidden={!menuOpen}
      >
        <nav
          aria-label="Mobile navigation"
          className="mx-auto max-w-7xl px-5 py-4 sm:px-6"
        >
          <div className="flex flex-col">
            {navLinks.map((link) => {
              const isActive = activeSection === link.section;

              return (
                <a
                  key={link.name}
                  href={link.href}
                  tabIndex={menuOpen ? 0 : -1}
                  onClick={(event) =>
                    handleNavigation(event, link.section)
                  }
                  aria-current={isActive ? "location" : undefined}
                  className={`border-b border-black/10 py-4 text-sm font-medium transition-colors duration-200 hover:text-orange-500 ${
                    isActive ? "text-orange-500" : "text-gray-700"
                  }`}
                >
                  <span className="flex items-center justify-between">
                    {link.name}

                    {isActive && (
                      <span
                        className="h-1.5 w-1.5 rounded-full bg-orange-500"
                        aria-hidden="true"
                      />
                    )}
                  </span>
                </a>
              );
            })}
          </div>

          <a
            href="tel:+919822193954"
            onClick={closeMenu}
            className="premium-button mt-4 block rounded-full border border-orange-500/30 px-5 py-3 text-center text-sm font-bold text-orange-500 transition hover:bg-orange-50"
          >
            Call 9822193954
          </a>
        </nav>
      </div>
    </header>
  );
}