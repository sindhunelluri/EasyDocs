import { Upload, FolderTree, Share2, ArrowRight } from 'lucide-react'
const steps = [
  [Upload, 'Step 1 – Upload', 'Upload your important documents, bills, certificates and warranty cards.'],
  [FolderTree, 'Step 2 – Organize', 'Categorize your documents, add details and choose private or shared access.'],
  [Share2, 'Step 3 – Access and Share', 'View, download and share documents whenever needed. Receive reminders before important expiry dates.'],
]
export default function HowItWorks() {
  return (
    <section id="how" className="section">
      <div className="container">
        <div className="section-head"><h2>Simple Steps. Easy Document Management.</h2></div>
        <ol className="steps">
          {steps.map(([Icon, t, d], i) => (
            <li key={t}>
              <div className="step"><span className="step-icon"><Icon size={30} /></span><h3>{t}</h3><p>{d}</p></div>
              {i < steps.length - 1 && <ArrowRight className="step-arrow" aria-hidden="true" size={28} />}
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}
