import { useEffect } from 'react';
import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { LanguageProvider } from './context/LanguageContext';
import { DOWNLOADER_PAGES } from './data/pagesConfig';
import { ContactPage } from './pages/ContactPage';
import { DownloaderPage } from './pages/DownloaderPage';
import { NotFoundPage } from './pages/NotFoundPage';
import { PrivacyPage } from './pages/PrivacyPage';
import { TermsPage } from './pages/TermsPage';

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [pathname]);
  return null;
}

export default function App() {
  return (
    <LanguageProvider>
      <BrowserRouter>
        <ScrollToTop />
        <div className="min-h-screen flex flex-col bg-white text-slate-900">
          <Header />
          <main className="flex-1">
            <Routes>
              <Route
                path="/"
                element={<DownloaderPage page={DOWNLOADER_PAGES['/']} />}
              />
              <Route
                path="/instagram-video-downloader"
                element={
                  <DownloaderPage
                    page={DOWNLOADER_PAGES['/instagram-video-downloader']}
                  />
                }
              />
              <Route
                path="/instagram-reels-downloader"
                element={
                  <DownloaderPage
                    page={DOWNLOADER_PAGES['/instagram-reels-downloader']}
                  />
                }
              />
              <Route
                path="/instagram-photo-downloader"
                element={
                  <DownloaderPage
                    page={DOWNLOADER_PAGES['/instagram-photo-downloader']}
                  />
                }
              />
              <Route
                path="/instagram-story-downloader"
                element={
                  <DownloaderPage
                    page={DOWNLOADER_PAGES['/instagram-story-downloader']}
                  />
                }
              />
              <Route
                path="/instagram-carousel-downloader"
                element={
                  <DownloaderPage
                    page={DOWNLOADER_PAGES['/instagram-carousel-downloader']}
                  />
                }
              />
              <Route
                path="/instagram-profile-downloader"
                element={
                  <DownloaderPage
                    page={DOWNLOADER_PAGES['/instagram-profile-downloader']}
                  />
                }
              />
              <Route
                path="/instagram-story-viewer"
                element={
                  <DownloaderPage
                    page={DOWNLOADER_PAGES['/instagram-story-viewer']}
                  />
                }
              />
              <Route
                path="/instagram-igtv-downloader"
                element={
                  <DownloaderPage
                    page={DOWNLOADER_PAGES['/instagram-igtv-downloader']}
                  />
                }
              />
              <Route path="/privacy" element={<PrivacyPage />} />
              <Route path="/terms" element={<TermsPage />} />
              <Route path="/contact" element={<ContactPage />} />
              <Route path="*" element={<NotFoundPage />} />
            </Routes>
          </main>
          <Footer />
        </div>
      </BrowserRouter>
    </LanguageProvider>
  );
}
