// What the page is supposed to say and link to. Change these when the site changes.
export const site = {
  name: "Marley Ferguson",
  bio: "NYC based dance floor reporter",
  email: "marleyferg@gmail.com",
  links: [
    { name: "Instagram", href: "https://www.instagram.com/marleyfergusonn/", handle: "@marleyfergusonn" },
    { name: "TikTok", href: "https://www.tiktok.com/@marleyfergusonn", handle: "@marleyfergusonn" },
    { name: "Spotify", href: "https://open.spotify.com/user/gummmie", handle: "Marley Ferguson" },
    { name: "Mondaysover", href: "https://mondaysover.com/i/a4k47jvx", handle: "mondaysover.com" },
  ],
};

// Values from the color tokens in styles.css.
export const themes = {
  light: { bg: "rgb(246, 246, 244)", fg: "rgb(20, 21, 26)", muted: "rgb(107, 109, 118)", accent: "rgb(47, 75, 214)" },
  dark: { bg: "rgb(14, 15, 19)", fg: "rgb(236, 236, 240)", muted: "rgb(139, 141, 152)", accent: "rgb(143, 162, 255)" },
};

// A 1x1 PNG, used to stand in for profile.jpg.
export const onePixelImage = Buffer.from(
  "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==",
  "base64",
);

// WCAG contrast ratio between two colors written as "#rrggbb" or "rgb(r, g, b)".
export function contrast(a, b) {
  const luminance = (color) => {
    const [r, g, bl] = parse(color).map((v) => {
      const s = v / 255;
      return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
    });
    return 0.2126 * r + 0.7152 * g + 0.0722 * bl;
  };
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

function parse(color) {
  const c = color.trim();
  if (c.startsWith("#")) return [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
  return c.match(/\d+/g).slice(0, 3).map(Number);
}
