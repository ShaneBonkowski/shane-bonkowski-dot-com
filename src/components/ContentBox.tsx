"use client";

import React, { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  FaGamepad,
  FaPenNib,
  FaPaintBrush,
  FaRegNewspaper,
} from "react-icons/fa";
import { ComicDataProps, ContentBoxProps } from "@/src/types/content-props";
import { comicData } from "@/src/data/comic-data";
import { usePointerHover } from "@/src/components/PointerInputProvider";
import {
  getComicSeenStorageKey,
  getPageSeenStorageKey,
  hasSeenContent,
  isContentRecentlyCreated,
} from "@/src/utils/content-seen";

// If two comics share a publication date, the higher comic number comes last.
const getNewestComic = (comics: ComicDataProps[] = []): ComicDataProps | null =>
  comics.reduce<ComicDataProps | null>((newestComic, comic) => {
    if (!newestComic) return comic;

    const comicDate = new Date(comic.dateISO).getTime();
    const newestComicDate = new Date(newestComic.dateISO).getTime();

    if (
      comicDate > newestComicDate ||
      (comicDate === newestComicDate && comic.comicNum > newestComic.comicNum)
    ) {
      return comic;
    }

    return newestComic;
  }, null);

const getIcon = (contentType: string) => {
  switch (contentType) {
    case "games":
      return (
        <FaGamepad className="text-primary-text-color-light dark:text-primary-text-color text-base sm:text-2xl" />
      );
    case "writing":
      return (
        <FaPenNib className="text-primary-text-color-light dark:text-primary-text-color text-base sm:text-2xl" />
      );
    case "art":
      return (
        <FaPaintBrush className="text-primary-text-color-light dark:text-primary-text-color text-base sm:text-2xl" />
      );
    case "comics":
      return (
        <FaRegNewspaper className="text-primary-text-color-light dark:text-primary-text-color text-base sm:text-2xl" />
      );
    default:
      return null;
  }
};

const ContentBox: React.FC<ContentBoxProps> = ({
  imageUrl,
  linkUrl,
  title,
  dateISO,
  description,
  contentType,
  openInNewTab,
  childDataKey,
}) => {
  const isHoverable = usePointerHover();
  const [hasSeen, setHasSeen] = useState<boolean | null>(null);

  // A series has one card, but each comic has its own reading history.
  // Reading an earlier comic should leave the newest one marked "New".
  const newestComic =
    childDataKey === null
      ? null
      : getNewestComic(comicData[childDataKey] ?? []);
  const seenStorageKey = newestComic
    ? getComicSeenStorageKey(linkUrl, newestComic.comicNum)
    : getPageSeenStorageKey(linkUrl);

  useEffect(() => {
    const updateSeenStatus = () => setHasSeen(hasSeenContent(seenStorageKey));
    const handleStorage = (event: StorageEvent) => {
      if (event.key === seenStorageKey) updateSeenStatus();
    };

    if (typeof window === "undefined") return;

    // Check once when the card appears. Check again if the reader opens the
    // content in another tab (storage) or returns with the Back button (pageshow).
    updateSeenStatus();
    // eslint-disable-next-line no-restricted-syntax
    window.addEventListener("storage", handleStorage);
    // eslint-disable-next-line no-restricted-syntax
    window.addEventListener("pageshow", updateSeenStatus);

    return () => {
      // eslint-disable-next-line no-restricted-syntax
      window.removeEventListener("storage", handleStorage);
      // eslint-disable-next-line no-restricted-syntax
      window.removeEventListener("pageshow", updateSeenStatus);
    };
  }, [seenStorageKey]);

  // Until we check local storage, hasSeen is null. Wait for an explicit false
  // so the "New" badge doesn't flash on content the reader has already seen.
  const isNew = isContentRecentlyCreated(dateISO) && hasSeen === false;

  // Use the same slug for aria-labelledby and the heading's id. This gives
  // the link a short name even though it also contains the full description.
  const slug = title.replace(/\s+/g, "-").toLowerCase();

  // The whole card opens one destination, so it needs just one Tab stop.
  // The "group" class lets hovering anywhere on the card underline the title
  // and enlarge the cover. Reduced motion keeps the cover at its usual size.
  return (
    <Link
      href={linkUrl}
      target={openInNewTab ? "_blank" : "_self"}
      rel="noopener noreferrer"
      id={`content-box-${slug}`}
      aria-labelledby={`content-box-title-${slug}`}
      className="group flex w-full flex-col mx-auto bg-button-color-light dark:bg-button-color rounded-lg overflow-hidden hover:no-underline active:no-underline"
    >
      <div className="relative">
        {/* The heading already identifies the destination. Leave alt empty
            so screen readers can skip the decorative cover. */}
        <Image
          key={`${imageUrl}-${title}`}
          src={imageUrl}
          alt=""
          width={500}
          height={422}
          className={`w-full h-full object-cover ${isHoverable ? "motion-safe:group-hover:scale-105" : ""}`}
        />
        {isNew && (
          <div className="absolute top-0 right-0 bg-red-500 text-white text-sm px-1 rounded-bl">
            New
          </div>
        )}
      </div>

      <div className="w-full flex flex-col flex-grow items-start my-3 p-3 sm:p-5 space-y-2 sm:space-y-3">
        <div className="flex items-center space-x-2 sm:space-x-3 text-primary-text-color-light dark:text-primary-text-color">
          <span aria-hidden="true">{getIcon(contentType)}</span>
          <h2
            id={`content-box-title-${slug}`}
            className={`font-bold m-0 leading-[1.4] text-content-box-title sm:text-content-box-title-sm group-active:underline ${isHoverable ? "group-hover:underline" : ""}`}
          >
            {title}
            {/* The visible "New" badge sits outside this heading. Include it
                here so readers hear it when they Tab to the link. The same
                approach lets us announce when a link opens a new tab. */}
            {isNew && <span className="sr-only"> (New)</span>}
            {openInNewTab && (
              <span className="sr-only"> (opens in a new tab)</span>
            )}
          </h2>
        </div>
        <p className="text-secondary-text-color-light dark:text-secondary-text-color text-content-box-subtitle sm:text-content-box-subtitle-sm leading-relaxed">
          {description}
        </p>
      </div>
    </Link>
  );
};

export default ContentBox;
