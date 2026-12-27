import { Link } from 'react-router-dom';
export function NotFoundPage() { return <main className="not-found"><p className="eyebrow">404</p><h1>That page wandered off.</h1><p>Return to the certificate portal to find your way back.</p><Link className="button button-dark" to="/">Go to the portal</Link></main>; }
