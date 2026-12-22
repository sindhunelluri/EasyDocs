import Navbar from '../components/Navbar.jsx'
import Footer from '../components/Footer.jsx'

export default function SectionPage({ children }) {
  return (
    <>
      <Navbar />
      <main id="main">{children}</main>
      <Footer />
    </>
  )
}