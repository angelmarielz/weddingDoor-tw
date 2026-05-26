/**
 * Adds <link rel="apple-touch-startup-image"> tags for every iPhone / iPad
 * device size with the matching media query. iOS Safari uses these when
 * the user adds the site to their home screen, showing a branded splash
 * instead of a blank white screen during launch.
 *
 * Reference: https://developer.apple.com/design/human-interface-guidelines/launching-your-app
 */

type SplashEntry = {
  file: string;
  width: number;
  height: number;
  ratio: number;
};

const SPLASH: SplashEntry[] = [
  { file: "iphone-13-pro-max", width: 428, height: 926, ratio: 3 }, // 13/14 Pro Max, 15 Plus
  { file: "iphone-13-pro",     width: 390, height: 844, ratio: 3 }, // 13/14/15 Pro
  { file: "iphone-12-pro",     width: 390, height: 844, ratio: 3 }, // 12/12 Pro
  { file: "iphone-x-xs",       width: 375, height: 812, ratio: 3 }, // X/XS/11 Pro
  { file: "iphone-xr-11",      width: 414, height: 896, ratio: 2 }, // XR/11
  { file: "iphone-8-plus",     width: 414, height: 736, ratio: 3 }, // 6+/7+/8+
  { file: "iphone-8",          width: 375, height: 667, ratio: 2 }, // 6/7/8/SE2
  { file: "iphone-se",         width: 320, height: 568, ratio: 2 }, // SE 1st gen
  { file: "ipad-pro-129",      width: 1024, height: 1366, ratio: 2 }, // iPad Pro 12.9"
  { file: "ipad-pro-11",       width: 834, height: 1194, ratio: 2 }, // iPad Pro 11"
  { file: "ipad-air-105",      width: 834, height: 1112, ratio: 2 }, // iPad Air 10.5"
  { file: "ipad-mini",         width: 768, height: 1024, ratio: 2 }, // iPad mini / Air
];

export function AppleSplashLinks() {
  return (
    <>
      {SPLASH.map((s) => {
        const media =
          `(device-width: ${s.width}px) and ` +
          `(device-height: ${s.height}px) and ` +
          `(-webkit-device-pixel-ratio: ${s.ratio}) and ` +
          `(orientation: portrait)`;
        return (
          <link
            key={s.file}
            rel="apple-touch-startup-image"
            href={`/splash/${s.file}.png`}
            media={media}
          />
        );
      })}
    </>
  );
}
