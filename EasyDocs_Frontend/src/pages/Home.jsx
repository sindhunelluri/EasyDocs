import Navbar from '../components/Navbar.jsx'
import Hero from '../components/Hero.jsx'
import NewInEasyDocs from '../components/NewInEasyDocs.jsx'
import DocumentCategories from '../components/DocumentCategories.jsx'
import Footer from '../components/Footer.jsx'

export default function Home() {
  return (
    <>
      <a className="skip" href="#main">Skip to content</a>
      <Navbar />
      <main id="main">
        <Hero />
        <NewInEasyDocs />
        <DocumentCategories />
        
      </main>
      <Footer />
    </>
  )
}