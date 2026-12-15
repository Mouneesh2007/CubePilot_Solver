import React from 'react';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { CubeProvider } from './context/CubeContext';
import { Header } from './components/Header';
import { Footer } from './components/Footer';
import { Home } from './pages/Home';
import { CubeInput } from './pages/CubeInput';
import { ImageUpload } from './pages/ImageUpload';
import { Validation } from './pages/Validation';
import { Solution } from './pages/Solution';
import { Visualizer } from './pages/Visualizer';
import { About } from './pages/About';

export const App: React.FC = () => {
  return (
    <CubeProvider>
      <BrowserRouter>
        <div className="flex min-h-screen flex-col">
          <Header />
          <main className="flex-1">
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/input" element={<CubeInput />} />
              <Route path="/upload" element={<ImageUpload />} />
              <Route path="/validate" element={<Validation />} />
              <Route path="/solution" element={<Solution />} />
              <Route path="/visualizer" element={<Visualizer />} />
              <Route path="/about" element={<About />} />
              <Route path="*" element={<Home />} />
            </Routes>
          </main>
          <Footer />
        </div>
      </BrowserRouter>
    </CubeProvider>
  );
};

export default App;
