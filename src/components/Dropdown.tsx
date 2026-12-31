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
  // Let the browser size the field for the longest option and draw the arrow.
  return (
    <select
      value={selected}
      onChange={(event) => setSelected(event.currentTarget.value)}
      aria-label={title}
      title={title}
      className="shrink-0 rounded-sm p-2 hover:bg-secondary-hover-color-light dark:hover:bg-secondary-hover-color text-base dark:[color-scheme:dark]
        bg-button-color-light dark:bg-button-color text-primary-text-color-light dark:text-primary-text-color"
    >
      {options.map(({ value, label }) => (
        <option key={value} value={value}>
          {label}
        </option>
      ))}
    </select>
  );
};

export default Dropdown;
