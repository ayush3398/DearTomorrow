import { Navigate, Route, Routes } from 'react-router'
import Layout from './components/Layout'
import Account from './pages/Account'
import Dashboard from './pages/Dashboard'
import Landing from './pages/Landing'
import Letter from './pages/Letter'
import Write from './pages/Write'
import { getToken } from './services/api'

const guard = (page) => (getToken() ? page : <Navigate to="/account?mode=signin" replace />)

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route path="/" element={<Landing />} />
        <Route path="/write" element={guard(<Write />)} />
        <Route path="/dashboard" element={guard(<Dashboard />)} />
        <Route path="/letter/:id" element={<Letter />} />
        <Route path="/account" element={<Account />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  )
}
