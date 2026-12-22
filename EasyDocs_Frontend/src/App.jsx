import { useEffect } from 'react'
import { Routes, Route, useLocation } from 'react-router-dom'
import Home from './pages/Home.jsx'
import Placeholder from './pages/PlaceHolder.jsx'
import SectionPage from './pages/SectionPage.jsx'
import Features from './components/Features.jsx'
import AboutUs from './components/AboutUs.jsx'
import FAQ from './components/FAQ.jsx'
import WhyEasyDocs from './components/WhyEasyDocs.jsx'
import HowItWorks from './components/HowItWorks.jsx'
import FamilyManagement from './components/FamilyManagement.jsx'
import WarrantyReminders from './components/WarrantyReminders.jsx'
import AccessAnywhere from './components/AccessAnywhere.jsx'
import Explore from './pages/Explore.jsx'
import Register from './pages/Register.jsx'
import Login from './pages/Login.jsx'
import Dashboard from './pages/Dashboard.jsx'

function ScrollManager() {
  const { pathname, hash } = useLocation()
  useEffect(() => {
    if (hash) setTimeout(() => document.getElementById(hash.slice(1))?.scrollIntoView(), 60)
    else window.scrollTo(0, 0)
  }, [pathname, hash])
  return null
}

const page = (el) => <SectionPage>{el}</SectionPage>

export default function App() {
  return (
    <>
      <ScrollManager />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/features" element={page(<Features />)} />
        <Route path="/about" element={page(<AboutUs />)} />
        <Route path="/faq" element={page(<FAQ />)} />
        <Route path="/why" element={page(<WhyEasyDocs />)} />
        <Route path="/how" element={page(<HowItWorks />)} />
        <Route path="/family" element={page(<FamilyManagement />)} />
        <Route path="/warranty" element={page(<WarrantyReminders />)} />
        <Route path="/access" element={page(<AccessAnywhere />)} />
        <Route path="/login" element={<Login />} />
        <Route path="/get-started" element={<Dashboard />} />
        <Route path="/page/:slug" element={<Placeholder />} />
        <Route path="/explore" element={<Explore />} />
        <Route path="/explore/:topic" element={<Explore />} />
        <Route path="/register" element={<Register />} />
      </Routes>
    </>
  )
}