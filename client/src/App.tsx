import { Route, Routes } from 'react-router'
import HomePage from './pages/HomePage.tsx'

export default function App() {
  return (
    <Routes>
      <Route index element={<HomePage />} />
    </Routes>
  )
}
