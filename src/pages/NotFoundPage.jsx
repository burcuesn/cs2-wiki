import { Link } from 'react-router-dom';
import Container from '../components/layout/Container.jsx';

export default function NotFoundPage() {
  return (
    <section className="grid-bg">
      <Container className="flex min-h-[60vh] flex-col items-start justify-center py-20">
        <p className="font-mono text-sm text-accent">ERROR 404</p>
        <h1 className="mt-3 font-display text-6xl font-bold uppercase sm:text-8xl">Bomb has been planted… somewhere else.</h1>
        <p className="mt-4 text-lg text-soft">The page you're looking for doesn't exist.</p>
        <Link
          to="/"
          className="clip-corner mt-8 bg-accent px-7 py-4 font-display text-sm font-bold tracking-[0.08em] text-ink uppercase"
        >
          Back to home
        </Link>
      </Container>
    </section>
  );
}
