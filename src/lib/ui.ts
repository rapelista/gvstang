/** The 12-column grid shared by the nav, frames and panels. */
export const grid12 = 'grid grid-cols-12 gap-x-gutter';

/** Grid areas either side of `--start`; both are full width on phones. */
export const side = 'col-span-full sm:col-start-1 sm:col-end-(--start)';
export const main = 'col-start-(--start) -col-end-1';

/** Solid panel below a frame. `overflow-clip` keeps sticky children working. */
export const leaf = 'mt-inset overflow-clip rounded-frame bg-deep';

/** Inline link with an icon; 44px hit area. */
export const iconLink =
  'inline-flex min-h-11 items-center gap-1.75 underline-offset-5 hover:underline';

/** Frame footer cell, with a ruler tick on its column edge from tablet up. */
export const footCell =
  'relative min-h-11 items-center sm:min-h-15 sm:before:absolute sm:before:top-0 sm:before:left-0 sm:before:h-2 sm:before:w-px sm:before:bg-rule';

export const button =
  'inline-flex min-h-13 items-center gap-3 px-5.5 whitespace-nowrap uppercase transition-colors duration-150 ease-out';
export const buttonDeep = 'bg-deep text-bone hover:bg-bone hover:text-deep';
export const buttonBone = 'bg-bone text-deep hover:bg-deep hover:text-bone';
