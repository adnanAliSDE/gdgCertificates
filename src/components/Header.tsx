import { ArrowUpRight, Moon, Sun } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useEffect, useState } from 'react';

export function Header() {
  const [dark, setDark] = useState(false);
  useEffect(() => {
    const saved = window.localStorage.getItem('gdg-theme');
    const initial = saved === 'dark' || (!saved && window.matchMedia('(prefers-color-scheme: dark)').matches);
    setDark(initial);
    document.documentElement.dataset.theme = initial ? 'dark' : 'light';
  }, []);
  function toggleTheme() {
    const next = !dark;
    setDark(next);
    document.documentElement.dataset.theme = next ? 'dark' : 'light';
    window.localStorage.setItem('gdg-theme', next ? 'dark' : 'light');
  }
  return <header className="site-header"><Link to="/" className="brand" aria-label="GDG Jammu certificate portal"><img className="logo-light" src="/assets/gdg-jammu-logo.webp" alt="GDG Jammu" /><img className="logo-dark" src="/assets/gdg-jammu-logo-dark.webp" alt="GDG Jammu" /></Link><nav><a href="https://www.gdgjammu.com/" target="_blank" rel="noreferrer">gdgjammu.com <ArrowUpRight size={14} /></a><Link to="/verify">Verify a certificate</Link><button className="theme-toggle" type="button" onClick={toggleTheme} aria-label={dark ? 'Switch to light mode' : 'Switch to dark mode'} title={dark ? 'Switch to light mode' : 'Switch to dark mode'}>{dark ? <Sun size={16} /> : <Moon size={16} />}</button></nav></header>;
}
