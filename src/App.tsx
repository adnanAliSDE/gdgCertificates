import { Route, Routes } from 'react-router-dom';
import { Header } from './components/Header';
import { Footer } from './components/Footer';
import { HomePage } from './pages/HomePage';
import { VerifyPage } from './pages/VerifyPage';
import { NotFoundPage } from './pages/NotFoundPage';
export function App() { return <div className="app-shell"><Header /><Routes><Route path="/" element={<HomePage />} /><Route path="/verify/:uuid" element={<VerifyPage />} /><Route path="/verify" element={<VerifyPage />} /><Route path="*" element={<NotFoundPage />} /></Routes><Footer /></div>; }
