"use client"; // need this since this component uses useState

import React, { useState, useCallback, useEffect, useRef } from "react";
import ContentSearchBar from "@/src/components/ContentSearchBar";
import ContentBox from "@/src/components/ContentBox";
import { ContentBoxProps } from "@/src/types/content-props";
import { contentBoxData } from "@/src/data/content-box-data";
import Pagination from "@/src/components/Pagination";

const ITEMS_PER_PAGE = 12; // divisible by 2 and 3, so full pg looks nice w/ all grid layouts

// Sort once before the first render so the newest cards appear first.
// Copy the array to preserve the order of the shared content data.
const sortedContentBoxData = [...contentBoxData].sort(
  (a, b) => new Date(b.dateISO).getTime() - new Date(a.dateISO).getTime(),
);

export default function Home() {
  const [filteredContent, setFilteredContent] =
    useState<ContentBoxProps[]>(sortedContentBoxData);
  const [currentPage, setCurrentPage] = useState(1);
  const [isPageChanging, setIsPageChanging] = useState(false);
  const [renderKey, setRenderKey] = useState(0);

  const resultsGrid = useRef<HTMLDivElement>(null);
  // Filtering and pagination can both take readers to page 1. Remember
  // whether they used a page button so we know when to focus the first card.
  const focusFirstCard = useRef(false);

  // Page numbers start at 1, but array indexes start at 0.
  const totalPages = Math.ceil(filteredContent.length / ITEMS_PER_PAGE);
  const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
  const endIndex = startIndex + ITEMS_PER_PAGE;
  const currentPageContent = filteredContent.slice(startIndex, endIndex);

  const handleFilteredContentChange = useCallback(
    (newContent: ContentBoxProps[]) => {
      setFilteredContent(newContent);
      // Keep focus in the search field or dropdown so readers can keep filtering.
      focusFirstCard.current = false;
      tryToChangePage(1);
    },
    [],
  );

  const tryToChangePage = (page: number) => {
    // Changes to provided page number if user is not already on that page.
    // Pauses for a couple anim frames and updates render state so that there
    // is time for the old page content to clear prior to re-rendering. Was
    // previously getting weird bugs where images lingered when changing.
    setCurrentPage((prevPage) => {
      if (prevPage !== page) {
        // Give each page a fresh grid so React creates new image elements
        // for its cards. Leave the grid empty during the transition.
        setIsPageChanging(true);
        setRenderKey((prev) => prev + 1);

        // Animation callbacks run before the browser paints. Scheduling a
        // second one gives it a chance to paint the empty grid in between.
        requestAnimationFrame(() => {
          requestAnimationFrame(() => {
            setIsPageChanging(false);
          });
        });

        return page;
      }

      return prevPage;
    });
  };

  const handlePageChange = (page: number) => {
    focusFirstCard.current = page !== currentPage;
    tryToChangePage(page);
  };

  useEffect(() => {
    // The page buttons come after the cards in the Tab order. Once the cards
    // appear, focus the first link so readers can Tab through the results.
    if (isPageChanging || !focusFirstCard.current) return;

    // Let the effect below handle scrolling so focus doesn't scroll past Search.
    resultsGrid.current?.querySelector("a")?.focus({ preventScroll: true });
    focusFirstCard.current = false;
  }, [isPageChanging, currentPage]);

  // Jump to the top so readers see Search and the first row of cards together.
  useEffect(() => {
    if (typeof window === "undefined") return;

    // eslint-disable-next-line no-restricted-syntax -- This effect runs in the browser after the page number changes.
    window.scrollTo({
      top: 0,
      left: 0,
      behavior: "instant",
    });
  }, [currentPage]);

  return (
    <>
      <ContentSearchBar
        contentData={sortedContentBoxData}
        setFilteredContent={handleFilteredContentChange}
      />

      {/* Keep this status outside the grid so it stays on the page when the
          cards change. Screen readers can announce a short summary like
          "20 results. Page 2 of 2." without reading every card aloud. */}
      <p role="status" className="sr-only">
        {filteredContent.length === 0
          ? "No results found."
          : `${filteredContent.length} ${filteredContent.length === 1 ? "result" : "results"}. Page ${currentPage} of ${totalPages}.`}
      </p>

      <div
        ref={resultsGrid}
        key={`${currentPage}-${renderKey}`}
        className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 mt-common-p sm:mt-common-p-sm px-common-p sm:px-common-p-sm gap-common-p sm:gap-common-p-sm"
        id="content-boxes"
      >
        {isPageChanging ? (
          // Don't show "No results found" while switching pages.
          <div />
        ) : currentPageContent.length > 0 ? (
          currentPageContent.map((box, index) => (
            <ContentBox
              key={`page-${currentPage}-${index}-${box.linkUrl}`}
              {...box}
            />
          ))
        ) : (
          // Span every column to center the message across the entire grid.
          <p className="col-span-1 sm:col-span-2 lg:col-span-3 text-small sm:text-small-sm text-secondary-text-color-light dark:text-secondary-text-color text-center">
            No results found.
          </p>
        )}
      </div>

      {/* Keep the page buttons near the bottom even when only a few cards match. */}
      <div className="flex-grow" />

      <Pagination
        currentPage={currentPage}
        totalPages={totalPages}
        onPageChange={handlePageChange}
      />
    </>
  );
}
