import { describe, expect, it } from "vitest";
import { hexToRgb } from "../src/core/color.ts";
import { stockedRingColors } from "../src/core/catalog.ts";
import { extractPaletteFromPixels, type Pixels } from "../src/core/image-to-pattern.ts";
import { lockedSize } from "../src/core/pattern.ts";

describe("Lock ratio", () => {
  it("follows whichever side is typed", () => {
    expect(lockedSize("w", 180, 90 / 180, 2, 500)).toEqual({ w: 180, h: 360 });
    expect(lockedSize("h", 360, 90 / 180, 2, 500)).toEqual({ w: 180, h: 360 });
  });

  it("keeps the ratio when the other side would pass the limits", () => {
    expect(lockedSize("w", 400, 0.5, 2, 500)).toEqual({ w: 250, h: 500 });
    expect(lockedSize("h", 400, 2, 2, 500)).toEqual({ w: 500, h: 250 });
    expect(lockedSize("w", 4, 4, 4, 500)).toEqual({ w: 16, h: 4 });
    expect(lockedSize("h", 4, 0.25, 4, 500)).toEqual({ w: 4, h: 16 });
  });
});

describe("More than 10 colors from a picture", () => {
  const stripes = (colors: string[]): Pixels => {
    const width = colors.length * 4, height = 20, data = new Uint8ClampedArray(width * height * 4);
    for (let y = 0; y < height; y++) for (let x = 0; x < width; x++) {
      data.set([...hexToRgb(colors[Math.floor(x / 4)]), 255], (y * width + x) * 4);
    }
    return { width, height, data } as Pixels;
  };
  // 21 colors, with a light, middle and dark shade of each hue
  const colors = ["ff0000", "ff9900", "ffee00", "00cc22", "00bbcc", "2244ff", "cc22dd"].flatMap((hex) =>
    [1, 0.78, 0.56].map((k) => "#" + hexToRgb("#" + hex).map((v) => Math.round(v * k).toString(16).padStart(2, "0")).join("")));

  it("keeps all 21 of the picture's own colors", () => {
    expect(extractPaletteFromPixels(stripes(colors), 21).map((c) => c.hex).sort()).toEqual([...colors].sort());
  });

  it("gives 21 ring colors when the shops sell them", () => {
    const stocked = stockedRingColors("18 SWG 3/16\"");
    const picture = stripes(stocked.slice(0, 21).map((c) => c.hex));
    expect(extractPaletteFromPixels(picture, 21, undefined, stocked)).toHaveLength(21);
  });
});
