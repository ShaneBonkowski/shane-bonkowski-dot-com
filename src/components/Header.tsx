"use client";

import Link from "next/link";
import Image from "next/image";
import { FaHome, FaGithub, FaInfoCircle, FaMoon, FaSun } from "react-icons/fa";
import { useEffect, useState } from "react";
import useIsGamesPath from "@/src/hooks/useIsGamesPath";
import { usePointerHover } from "@/src/components/PointerInputProvider";

const Header: React.FC = () => {
  const isGamesPath = useIsGamesPath();
  const isHoverable = usePointerHover();
  const [isDarkMode, setIsDarkMode] = useState(true);
  const [isButtonVisible, setIsButtonVisible] = useState(true);

  useEffect(() => {
    // Return early during SSR/static generation.
    // This is needed to prevent errors when using localStorage in a server-side
    // rendered environment.
    if (typeof window === "undefined") return;

    /* eslint-disable no-restricted-syntax */
    const theme = localStorage.getItem("theme");
    /* eslint-enable no-restricted-syntax */

    // Check for saved user preference for theme.
    // If no preference, assume dark since that's the default
    if (theme === "dark" || !theme) {
      if (!document.documentElement.classList.contains("dark")) {
        document.documentElement.classList.add("dark");
      }
      setIsDarkMode(true);
    } else {
      if (document.documentElement.classList.contains("dark")) {
        document.documentElement.classList.remove("dark");
      }
      setIsDarkMode(false);
    }
  }, []);

  useEffect(() => {
    // Back can leave a game without closing its menu. Show the header
    // again so the next game starts with its Home button visible.
    if (!isGamesPath) {
      setIsButtonVisible(true);
      return;
    }

    const handleUiMenuOpen = () => setIsButtonVisible(false);
    const handleUiMenuClose = () => setIsButtonVisible(true);
    const handleManualRevealHeader = () => setIsButtonVisible(true);

    document.addEventListener("uiMenuOpen", handleUiMenuOpen);
    document.addEventListener("uiMenuClose", handleUiMenuClose);
    document.addEventListener("manualRevealHeader", handleManualRevealHeader);

    return () => {
      document.removeEventListener("uiMenuOpen", handleUiMenuOpen);
      document.removeEventListener("uiMenuClose", handleUiMenuClose);
      document.removeEventListener(
        "manualRevealHeader",
        handleManualRevealHeader,
      );
    };
  }, [isGamesPath]);

  const toggleDarkMode = () => {
    document.documentElement.classList.toggle("dark");
    const newTheme = document.documentElement.classList.contains("dark")
      ? "dark"
      : "light";

    // eslint-disable-next-line no-restricted-syntax
    localStorage.setItem("theme", newTheme);
    setIsDarkMode(newTheme === "dark");
  };

  return (
    <header
      className={`z-50 pointer-events-none flex justify-between items-center ${
        isGamesPath && !isButtonVisible ? "hidden" : ""
      } ${isGamesPath ? "app-mode fixed top-3 left-4" : "p-common-p sm:p-common-p-sm"}`}
      id="header"
    >
      {/* Left Section: Logo & Title */}
      <Link
        href="/"
        passHref
        className={`link pointer-events-auto no-underline ${
          isHoverable ? "hover:no-underline" : ""
        } interactive-control active:no-underline`}
        aria-label="Shane's Games Home"
        title="Shane's Games Home"
      >
        <div
          className={`shanes-games-logo space-x-1 sm:space-x-3 ${
            isGamesPath ? "p-[8px] pr-[12px]" : "p-[0px]"
          }`}
        >
          <Image
            src="/webps/mars-logo-small.webp"
            alt=""
            width={120}
            height={120}
            className={`interactive-control ${
              isGamesPath ? "w-7 h-7 sm:w-9 sm:h-9" : "w-9 h-9 sm:w-14 sm:h-14"
            }`}
          />
          {!isGamesPath && (
            <div>
              <h1
                className={`text-logo-title sm:text-logo-title-sm text-right m-0 ${
                  isGamesPath ? "text-outline-light dark:text-outline-dark" : ""
                }`}
              >
                SHANES GAMES
              </h1>
              <p
                className={`text-logo-subtitle sm:text-logo-subtitle-sm text-right m-0 ${
                  isGamesPath
                    ? "text-outline-light dark:text-outline-dark text-primary-text-color-light dark:text-primary-text-color"
                    : "text-secondary-text-color-light dark:text-secondary-text-color"
                }`}
              >
                Black Hole Reject
              </p>
            </div>
          )}
        </div>
      </Link>

      {/* Right Section: Navigation Buttons */}
      {!isGamesPath && (
        <nav
          className="pointer-events-auto flex space-x-1 sm:space-x-2"
          aria-label="Main"
        >
          {/* The icon changes with the theme. aria-pressed tells screen
              readers whether dark mode is currently on. */}
          <button
            onClick={toggleDarkMode}
            aria-pressed={isDarkMode}
            className={`px-[6px] py-[10px] text-primary-text-color-light dark:text-primary-text-color ${
              isHoverable
                ? "hover:text-secondary-text-color-light dark:hover:text-secondary-text-color"
                : ""
            } active:text-secondary-text-color-light dark:active:text-secondary-text-color cursor-pointer`}
            aria-label="Toggle Dark Mode"
            title="Toggle Dark Mode"
          >
            {isDarkMode ? <FaSun size={24} /> : <FaMoon size={24} />}
          </button>

          <Link
            href="/main/about"
            className="link interactive-control"
            aria-label="About"
            title="About"
          >
            <div
              className={`px-[6px] py-[10px] text-primary-text-color-light dark:text-primary-text-color ${
                isHoverable
                  ? "hover:text-secondary-text-color-light dark:hover:text-secondary-text-color"
                  : ""
              } active:text-secondary-text-color-light dark:active:text-secondary-text-color cursor-pointer`}
            >
              <FaInfoCircle size={24} />
            </div>
          </Link>

          <a
            href="https://github.com/ShaneBonkowski"
            target="_blank"
            rel="noopener noreferrer"
            className={`interactive-control px-[6px] py-[10px] text-primary-text-color-light dark:text-primary-text-color ${
              isHoverable
                ? "hover:text-secondary-text-color-light dark:hover:text-secondary-text-color"
                : ""
            } active:text-secondary-text-color-light dark:active:text-secondary-text-color`}
            aria-label="Shane's GitHub"
            title="Shane's GitHub"
          >
            <FaGithub size={24} />
          </a>

          <Link
            href="/"
            className="link interactive-control"
            aria-label="Shane's Games Home"
            title="Shane's Games Home"
          >
            <div
              // Left margin (pl), instead of px like the others, so that it doesn't shift the whole header left
              className={`pl-[6px] py-[10px] text-primary-text-color-light dark:text-primary-text-color ${
                isHoverable
                  ? "hover:text-secondary-text-color-light dark:hover:text-secondary-text-color"
                  : ""
              } active:text-secondary-text-color-light dark:active:text-secondary-text-color cursor-pointer`}
            >
              <FaHome size={24} />
            </div>
          </Link>
        </nav>
      )}
    </header>
  );
};

export default Header;
