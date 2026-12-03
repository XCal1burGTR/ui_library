/**
 * Type declarations for the remote modules (the names after `xtremisxUi/` match federation.exposes.ts).
 * In a real project derive them from the published types instead:
 *   npm i -D xtremisx-ui
 *   declare module 'xtremisxUi/Button' { export const Button: typeof import('xtremisx-ui').Button }
 */
declare module 'xtremisxUi/ThemeProvider' {
  export const ThemeProvider: typeof import('../../src/components/ThemeProvider').ThemeProvider;
  export const useTheme: typeof import('../../src/components/ThemeProvider').useTheme;
}
declare module 'xtremisxUi/Button' {
  export const Button: typeof import('../../src/components/Button').Button;
}
declare module 'xtremisxUi/Card' {
  export const Card: typeof import('../../src/components/Card').Card;
}
declare module 'xtremisxUi/Badge' {
  export const Badge: typeof import('../../src/components/Badge').Badge;
}
