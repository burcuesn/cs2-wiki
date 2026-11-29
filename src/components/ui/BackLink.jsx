import { Link } from 'react-router-dom';
import { ArrowLeftIcon } from './Icons.jsx';

export default function BackLink({ to, children }) {
  return (
    <Link
      to={to}
      className="inline-flex h-11 items-center gap-2 font-mono text-xs tracking-wider text-muted uppercase hover:text-accent"
    >
      <ArrowLeftIcon className="h-4 w-4" />
      {children}
    </Link>
  );
}
