"use client";

import React from "react";

interface DropdownProps {
  options: { value: string; label: string }[];
  selected: string;
  setSelected: (value: string) => void;
  title: string;
}

const Dropdown: React.FC<DropdownProps> = ({
  options,
  selected,
  setSelected,
  title,
}) => {
  // Keep the width at 11ch so it scales with the font and still leaves room
  // for Search.
  return (
    <div className="relative shrink-0">
      <select
        value={selected}
        onChange={(event) => setSelected(event.currentTarget.value)}
        aria-label={title}
        title={title}
        className="content-filter w-[11ch] h-full cursor-pointer rounded-sm p-2 pr-5
          bg-button-color-light dark:bg-button-color text-primary-text-color-light dark:text-primary-text-color
          text-small sm:text-small-sm"
      >
        {options.map(({ value, label }) => (
          <option key={value} value={value}>
            {label}
          </option>
        ))}
      </select>
      {/* Let taps pass through the arrow to open the select underneath. */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 right-2 flex items-center text-small sm:text-small-sm text-primary-text-color-light dark:text-primary-text-color"
      >
        ▼
      </span>
    </div>
  );
};

export default Dropdown;
