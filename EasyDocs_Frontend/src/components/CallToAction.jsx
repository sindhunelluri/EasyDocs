import { Link } from 'react-router-dom'

export default function CallToAction() {
  return (
    <section className="cta">
      <div className="container">
        <h2>Start Managing Your Documents the Easy Way.</h2>
        <p>Bring your important documents together and make everyday document management simpler.</p>
        <Link to="/get-started" className="btn btn-light btn-lg">Get Started</Link>
      </div>
    </section>
  )
}