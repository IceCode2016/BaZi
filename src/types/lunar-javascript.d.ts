declare module 'lunar-javascript' {
  // Minimal typing for the parts of lunar-javascript this app uses.
  export const Solar: {
    fromYmdHms(y: number, m: number, d: number, h: number, mi: number, s: number): any;
  };
}
