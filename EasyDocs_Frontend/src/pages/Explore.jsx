import { NavLink, useParams } from 'react-router-dom'
import { Lightbulb, ListChecks, Users, BellRing, Smartphone, ChevronRight } from 'lucide-react'
import Navbar from '../components/Navbar.jsx'
import Footer from '../components/Footer.jsx'
import WhyEasyDocs from '../components/WhyEasyDocs.jsx'
import HowItWorks from '../components/HowItWorks.jsx'
import FamilyManagement from '../components/FamilyManagement.jsx'
import WarrantyReminders from '../components/WarrantyReminders.jsx'
import AccessAnywhere from '../components/AccessAnywhere.jsx'

const topics = [
  ['why', 'Why EasyDocs?', Lightbulb, WhyEasyDocs],
  ['how', 'How It Works', ListChecks, HowItWorks],
  ['family', 'Family Management', Users, FamilyManagement],
  ['warranty', 'Warranty Reminders', BellRing, WarrantyReminders],
  ['access', 'Access Anywhere', Smartphone, AccessAnywhere],
]

export default function Explore() {
  const { topic } = useParams()
  const current = topics.find(t => t[0] === topic) || topics[0]
  const Content = current[3]
  return (
    <>
      <Navbar />
      <main id="main" className="explore">
        <div className="container">
          <h1 className="explore-title">Explore EasyDocs</h1>
          <div className="explore-grid">
            <nav className="explore-nav" aria-label="Explore topics">
              {topics.map(([key, label, Icon]) => (
                <NavLink key={key} to={`/explore/${key}`} className={() => (key === current[0] ? 'active' : '')}>
                  <Icon size={20} /><span>{label}</span><ChevronRight size={18} className="en-chev" />
                </NavLink>
              ))}
            </nav>
            <div className="explore-body" key={current[0]}><Content /></div>
          </div>
        </div>
      </main>
      
      <Footer />
    </>
  )
}