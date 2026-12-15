import { Link } from 'react-router-dom';

export default function NotFound() {
  return (
    <section className="empty-state">
      <h1>404 · Page not found</h1>
      <p>This page may have moved or been removed.</p>
      <p><Link to="/"><strong>Back to home</strong></Link></p>
    </section>
  );
}
