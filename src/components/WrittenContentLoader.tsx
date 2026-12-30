"use client";

import React, { useRef, useState, useLayoutEffect } from "react";
import Image from "next/image";

// Avg WPM source https://www.sciencedirect.com/science/article/abs/pii/S0749596X19300786#:~:text=Based%20on%20the%20analysis%20of,and%20260%20wpm%20for%20fiction.
const avgWPMReading = 238;

interface WrittenContentLoaderProps {
  title: string;
  subtitle: string;
  date: string;
  contentImageUrl: string;
  contentImageAlt: string;
  contentImageWidth?: number;
  contentImageHeight?: number;
  artContent?: boolean;
  children?: React.ReactNode;
}

const WrittenContentLoader: React.FC<WrittenContentLoaderProps> = ({
  title,
  subtitle,
  date,
  contentImageUrl,
  contentImageAlt,
  contentImageWidth = 500,
  contentImageHeight = 422,
  artContent = false,
  children = null,
}) => {
  const contentRef = useRef<HTMLDivElement>(null);
  const [totalReadDurationMinutes, setTotalReadDurationMinutes] = useState<
    number | null
  >(null);

  useLayoutEffect(() => {
    if (!artContent && contentRef.current) {
      const text = contentRef.current.textContent || "";
      const wordCount = text.trim().split(/\s+/).length;
      setTotalReadDurationMinutes(Math.ceil(wordCount / avgWPMReading) + 1);
    }
  }, [artContent, children]);

  // Use <article> so screen readers can identify this as a self-contained
  // piece of content. Use aria-labelledby to announce its title, and omit
  // aria-describedby to avoid reading the entire story up front.
  return (
    <article
      className={`max-w-3xl mx-auto written-content-container`}
      id={title.toLowerCase().replace(/\s+/g, "-")}
      aria-labelledby="story-content-title"
    >
      {/* Header */}
      <h1 id="story-content-title" className="text-center">
        {title}
      </h1>
      <h3 className="italic text-center my-0">{subtitle}</h3>

      {/* Image */}
      {/* Limit artContent to 90% of the screen height. Use dvh
          because --app-vh shrinks as readers pinch to zoom in, which
          would shrink the image and cancel out the zoom. */}
      {/* NOTE: mb-0 on artwork with body text since there is no date to serve as a buffer */}
      <div
        className={`my-8 mx-auto flex justify-center ${
          artContent ? "max-h-[90dvh] w-auto" : "w-3/4 h-3/4 sm:w-1/2 sm:h-1/2"
        } ${artContent && children !== null ? "mb-0" : ""}`}
      >
        <Image
          src={contentImageUrl}
          alt={contentImageAlt}
          width={contentImageWidth}
          height={contentImageHeight}
          className="object-contain"
        />
      </div>

      {/* Reserve one line until we can count the story's words in the browser. */}
      {!artContent && (
        <p className="text-center mt-0 mb-0">
          {totalReadDurationMinutes === null ? (
            <>&nbsp;</>
          ) : (
            `${totalReadDurationMinutes} minute read`
          )}
        </p>
      )}

      {/* Body */}
      {children !== null && (
        <>
          <hr />
          <div ref={contentRef} id="story-content-body">
            {children}
          </div>
          <hr />
        </>
      )}

      {/* Date */}
      <p className="text-center text-secondary-text-color-light dark:text-secondary-text-color mt-0">
        {date}
      </p>
    </article>
  );
};

export default WrittenContentLoader;
