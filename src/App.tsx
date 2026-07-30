import { Routes, Route } from 'react-router-dom'
import Layout from './components/Layout'
import Dashboard from './pages/Dashboard'
import Contacts from './pages/Contacts'
import Inventory from './pages/Inventory'
import Activities from './pages/Activities'

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route path="/" element={<Dashboard />} />
        <Route path="/contacts" element={<Contacts />} />
        <Route path="/inventory" element={<Inventory />} />
        <Route path="/activities" element={<Activities />} />
      </Route>
    </Routes>
  )
}
