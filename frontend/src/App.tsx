import { Route, Routes } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { Header } from './components/Header';
import { HomePage } from './pages/HomePage';
import { PoolPage } from './pages/PoolPage';
import { SubmissionPage } from './pages/SubmissionPage';
import { CreatePoolPage } from './pages/CreatePoolPage';
import { MySubmissionsPage } from './pages/MySubmissionsPage';
import { ReviewerPage } from './pages/ReviewerPage';

export function App() {
  return (
    <>
      <Header />
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/pool/:id" element={<PoolPage />} />
        <Route path="/submission/:id" element={<SubmissionPage />} />
        <Route path="/create" element={<CreatePoolPage />} />
        <Route path="/me/submissions" element={<MySubmissionsPage />} />
        <Route path="/me/pools" element={<ReviewerPage />} />
      </Routes>
      <Toaster position="bottom-right" toastOptions={{ style: { borderRadius: 2, background: '#0c0c0d', color: '#fff' } }} />
    </>
  );
}
