"use client";

import React from "react";
import { FaUndo } from "react-icons/fa";
import GameIconButton from "@/src/components/GameIconButton";
import { GenerationPreset } from "@/src/games/perlin-noise/generation-presets";
import { TILE_TYPES, TileType } from "@/src/games/perlin-noise/tile-utils";
import GameTextInput from "@/src/components/GameTextInput";
import GameFakeIconButton from "@/src/components/GameFakeIconButton";

interface GenerationPresetBoxProps {
  preset: GenerationPreset;
  onUpdateName: (name: string) => void;
  onUpdateOctaves: (octaves: number) => void;
  onUpdateThreshold: (tileType: TileType, threshold: number) => void;
  onReset: () => void;
}

const GenerationPresetBox: React.FC<GenerationPresetBoxProps> = ({
  preset,
  onUpdateName,
  onUpdateOctaves,
  onUpdateThreshold,
  onReset,
}) => {
  // Get ordered tile types for proper threshold constraints
  const orderedTileTypes = [
    TILE_TYPES.DEEP_WATER,
    TILE_TYPES.SHALLOW_WATER,
    TILE_TYPES.BEACH,
    TILE_TYPES.SOIL,
    TILE_TYPES.GRASS,
    TILE_TYPES.FOREST,
    TILE_TYPES.MOUNTAIN,
    TILE_TYPES.SNOW,
  ];

  const getSliderConstraints = (currentTileType: TileType) => {
    const currentIndex = orderedTileTypes.indexOf(currentTileType);
    const prevTileType = orderedTileTypes[currentIndex - 1];
    const nextTileType = orderedTileTypes[currentIndex + 1];

    const min = prevTileType ? preset.generation[prevTileType] : 0;
    const max = nextTileType ? preset.generation[nextTileType] : 1;

    return { min, max };
  };

  const formatTileTypeName = (tileType: TileType) => {
    return tileType
      .replace(/_/g, " ")
      .toLowerCase()
      .replace(/\b\w/g, (letter) => letter.toUpperCase());
  };

  return (
    <div className={"p-4 rounded-lg border-2 border-gray-500"}>
      {/* Preset Name and controls */}
      <div className="mb-4 gap-2 flex items-center justify-between">
        {/* Use a fake button as a spacer to allow the text to be centered properly */}
        <GameFakeIconButton sizeFallback={30} invisible={true} />
        <GameTextInput
          label="Generation preset name"
          placeholder="Preset name here..."
          value={preset.name}
          onChange={onUpdateName}
          maxLength={16}
          className="w-full p-2 text-center bg-transparent border-b border-transparent focus:border-gray-500"
        />
        <GameIconButton
          onClick={onReset}
          icon={<FaUndo size={30} />}
          ariaLabel="Reset Preset"
          title="Reset Preset"
        />
      </div>

      {/* Octaves Slider */}
      <div className="mb-4">
        <label htmlFor="generation-octaves">Octaves</label>: {preset.octaves}
        {/* Make clickable area larger */}
        <div className="pt-2 pb-4">
          <input
            id="generation-octaves"
            type="range"
            min="1"
            max="4"
            step="1"
            value={preset.octaves}
            onChange={(e) => onUpdateOctaves(parseInt(e.target.value))}
            className="game-interactive-control w-full"
          />
        </div>
      </div>

      {/* Generation Threshold Sliders */}
      <div className="flex flex-col gap-4">
        {orderedTileTypes.map((tileType) => {
          const { min, max } = getSliderConstraints(tileType);
          const value = preset.generation[tileType];

          return (
            <div key={tileType} className="flex flex-col">
              {/* Keep the current value outside the label because the slider
                  already reports its value to screen readers. This prevents
                  the value from being announced twice and keeps the setting
                  name consistent as the slider moves. */}
              <div>
                <label htmlFor={`threshold-${tileType}`}>
                  {formatTileTypeName(tileType)}
                </label>
                : {value.toFixed(2)}
              </div>
              {/* Make clickable area larger */}
              <div className="pt-2 pb-4">
                <input
                  id={`threshold-${tileType}`}
                  type="range"
                  min={min}
                  max={max}
                  step="0.01"
                  value={value}
                  onChange={(e) =>
                    onUpdateThreshold(tileType, parseFloat(e.target.value))
                  }
                  className="game-interactive-control w-full"
                  // Disable if no valid range, or if this is the last
                  // tile type since it has no next tile to constrain against.
                  disabled={min >= max || tileType === TILE_TYPES.SNOW}
                  title={
                    tileType === TILE_TYPES.SNOW
                      ? "Snow threshold is fixed at 1.0 as the final tile type"
                      : undefined
                  }
                />
              </div>
              <div className="flex justify-between text-xs text-gray-600 dark:text-gray-400">
                <span>{min.toFixed(2)}</span>
                <span>{max.toFixed(2)}</span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default GenerationPresetBox;
