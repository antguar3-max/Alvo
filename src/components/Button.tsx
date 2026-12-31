import type { ComponentProps } from 'react';
import { Link } from 'react-router';

interface Look {
  variant?: 'primary' | 'ghost';
}

const classes = (variant: Look['variant'], extra?: string) =>
  ['btn', variant && `btn-${variant}`, extra].filter(Boolean).join(' ');

/** Does something on this screen. */
export function Button({ variant, className, ...props }: ComponentProps<'button'> & Look) {
  return <button type="button" className={classes(variant, className)} {...props} />;
}

/** Goes to another screen. */
export function ButtonLink({ variant, className, ...props }: ComponentProps<typeof Link> & Look) {
  return <Link className={classes(variant, className)} {...props} />;
}
