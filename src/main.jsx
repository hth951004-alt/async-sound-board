import { lazy, StrictMode, Suspense } from 'react'
import { createRoot } from 'react-dom/client'
import { HashRouter, Navigate, Route, Routes } from 'react-router-dom'
import CursorTrail from './CursorTrail.jsx'
import HomePage from './landing/HomePage.jsx'
import { PageTransitionProvider } from './loading/PageTransition.jsx'
import AboutPage from './about/AboutPage.jsx'
import ProductPage from './product/ProductPage.jsx'
import ShopPage from './shop/ShopPage.jsx'
import './styles.css'
/* Load last so footprint trail `cursor: none` wins over page `cursor: pointer` rules */
import './cursor-trail.css'

const App = lazy(() => import('./App.jsx'))

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <HashRouter>
      <PageTransitionProvider>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="/product" element={<ProductPage />} />
          <Route path="/shop" element={<ShopPage />} />
          <Route
            path="/board"
            element={
              <Suspense fallback={null}>
                <App />
              </Suspense>
            }
          />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </PageTransitionProvider>
    </HashRouter>
    {/* Site-wide footprint trail — after routes so it paints above page UI */}
    <CursorTrail />
  </StrictMode>,
)
