// NOTE: [Copied Snippet]
// [Source](https://sourcegraph.com/github.com/ladifire-opensource/postman-web--source-code/-/blob/js/controllers/theme/ThemeHelpers.js)

type HSL = {
  h: number;
  s: number;
  l: number;
};

function hexToHSL(hex: string): HSL {
  let { r, g, b } = hexToRGB(hex);
  let min = 0;
  let max = 0;

  r /= 255;
  g /= 255;
  b /= 255;
  max = Math.max(r, g, b);
  min = Math.min(r, g, b);

  let [h, s, l] = [0, 0, (max + min) / 2];
  if (max == min) {
    h = s = 0; // achromatic
  } else {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    switch (max) {
      case r:
        h = (g - b) / d + (g < b ? 6 : 0);
        break;
      case g:
        h = (b - r) / d + 2;
        break;
      case b:
        h = (r - g) / d + 4;
        break;
    }
    h /= 6;
  }

  return { h, s, l };
}

type RGB = {
  r: number;
  g: number;
  b: number;
};

/**
 * Convert hex to hexToRGB
 */
export function hexToRGB(hex: string): RGB {
  const result = (/^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i).exec(hex);
  if (!result) {
    return {} as RGB;
  }
  return {
    r: parseInt(result[1], 16),
    g: parseInt(result[2], 16),
    b: parseInt(result[3], 16),
  };
}

/**
 * hue to rgb
 */
function _hue2rgb(p: number, q: number, t: number) {
  if (t < 0) t += 1;
  if (t > 1) t -= 1;
  if (t < 1 / 6) return p + (q - p) * 6 * t;
  if (t < 1 / 2) return q;
  if (t < 2 / 3) return p + (q - p) * (2 / 3 - t) * 6;

  return p;
}

/**
 * RGB to HEX
 */
function _rgbToHex(rgb: number) {
  const hex = Number(rgb).toString(16);
  if (hex.length < 2) {
    return "0" + hex;
  }
  return hex;
}

/**
 * HSL to HEX
 */
export function hslToHEX({ h, s, l }: HSL): string {
  let r, g, b;
  if (l < 0) {
    l = 0;
  }
  if (l > 1) {
    l = 1;
  }
  if (s == 0) {
    r = g = b = l; // achromatic
  } else {
    const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
    const p = 2 * l - q;
    r = _hue2rgb(p, q, h + 1 / 3);
    g = _hue2rgb(p, q, h);
    b = _hue2rgb(p, q, h - 1 / 3);
  }

  r = Math.round(r * 255);
  g = Math.round(g * 255);
  b = Math.round(b * 255);

  return `#${_rgbToHex(r)}${_rgbToHex(g)}${_rgbToHex(b)}`;
}

/**
 * Lighten the color by given percentage
 */
export function lighten(color: string, percentage: number) {
  const hsl = hexToHSL(color);
  return hslToHEX({ ...hsl, l: hsl.l + percentage });
}

/**
 * Darken the color by given percentage
 */
export function darken(color: string, percentage: number) {
  const hsl = hexToHSL(color);
  return hslToHEX({ ...hsl, l: hsl.l - percentage });
}

/**
 * Check if color is perceived as light color
 *  https://en.wikipedia.org/wiki/Luma_(video)
 */
export function isLightColor({ r, g, b }: RGB): boolean {
  return (0.2126 * r + 0.7152 * g + 0.0722 * b) > 180;
}

export function blend(color: string, percentage: number) {
  const rgb = hexToRGB(color);

  if (!percentage) {
    percentage = 70;
  }

  const result = isLightColor(rgb)
    ? darken(color, percentage)
    : lighten(color, percentage);

  const contrast = contrastRatio(rgb, hexToRGB(result));

  if (contrast >= 4.5) {
    return result;
  }

  // Try opposite direction if not enough contrast
  return isLightColor(rgb)
    ? lighten(color, percentage)
    : darken(color, percentage);
}

function contrastRatio(c1: RGB, c2: RGB): number {
  const L1 = relativeLuminance(c1);
  const L2 = relativeLuminance(c2);
  const lighter = Math.max(L1, L2);
  const darker = Math.min(L1, L2);
  return (lighter + 0.05) / (darker + 0.05);
}

function relativeLuminance({ r, g, b }: RGB): number {
  const toLinear = (c: number) => {
    c /= 255;
    return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
  };
  const R = toLinear(r);
  const G = toLinear(g);
  const B = toLinear(b);
  return 0.2126 * R + 0.7152 * G + 0.0722 * B;
}
