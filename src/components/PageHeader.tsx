import type { ReactNode } from 'react';
import { ButtonLink } from './Button';

interface Props {
  title: ReactNode;
  back?: { to: string; label: string };
  children?: ReactNode;
}

export function PageHeader({ title, back, children }: Props) {
  return (
    <header className="page-header">
      {back && (
        <ButtonLink variant="ghost" to={back.to}>
          {back.label}
        </ButtonLink>
      )}
      <h1>{title}</h1>
      {children}
    </header>
  );
}
