// 44px hit area, about 25px visual chip
export const labelLink =
  'group inline-flex h-11 items-center font-mono text-meta uppercase text-foreground';

export const labelChip =
  'px-2 py-1 group-hover:bg-primary group-hover:text-primary-foreground group-data-[active=true]:bg-foreground group-data-[active=true]:text-background group-data-[active=true]:group-hover:bg-foreground group-data-[active=true]:group-hover:text-background';

export const buttonPrimary =
  'inline-flex h-11 items-center justify-center border-2 border-primary bg-primary px-5 font-mono text-meta uppercase text-primary-foreground hover:bg-background hover:text-primary active:bg-primary active:text-primary-foreground';

/** Separator: <span aria-hidden="true" class={sep}>/</span> */
export const sep = 'text-muted-foreground';

export const tagLink =
  'inline-flex h-9 items-center border-2 border-foreground px-3 font-mono text-meta uppercase text-foreground hover:border-primary hover:bg-primary hover:text-primary-foreground aria-[current=page]:bg-foreground aria-[current=page]:text-background aria-[current=page]:hover:border-foreground aria-[current=page]:hover:bg-foreground aria-[current=page]:hover:text-background';

export const tocLink =
  '-ml-px block border-l-2 border-transparent py-1.5 text-small text-muted-foreground hover:text-foreground aria-[current=location]:border-primary aria-[current=location]:text-foreground focus-visible:-outline-offset-2';
