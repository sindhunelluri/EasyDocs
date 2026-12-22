import { MapPinOff, SearchX, BellOff, Share2, Users, FolderClosed, CheckCircle2 } from 'lucide-react'
const problems = [
  [MapPinOff, 'Documents scattered across different locations.'],
  [SearchX, 'Difficulty finding documents when urgently required.'],
  [BellOff, 'Forgotten warranty and expiry dates.'],
  [Share2, 'Inconvenient family document sharing.'],
  [Users, "Difficulty managing multiple family members' documents."],
  [FolderClosed, 'Dependence on physical files and different storage applications.'],
]
export default function WhyEasyDocs() {
  return (
    <section id="why" className="section">
      <span id="problem" className="anchor" />
      <div className="container why-grid">
        <div>
          <h2>Your Important Documents Shouldn't Be Difficult to Find.</h2>
          <p>People often keep important documents scattered across physical files, mobile galleries, WhatsApp messages, emails and different cloud storage platforms. Finding a particular document when urgently needed becomes difficult.</p>
          <p>People also forget warranty expiry dates, insurance renewal dates and other important deadlines. Managing documents for multiple family members adds more difficulty, especially when documents need to be shared while maintaining privacy.</p>
          <ul className="problem-list">
            {problems.map(([Icon, t]) => <li key={t}><Icon size={20} />{t}</li>)}
          </ul>
        </div>
        <aside className="solution">
          <CheckCircle2 size={34} />
          <h3>The EasyDocs solution</h3>
          <p>EasyDocs brings all your important documents together in one secure platform, making document storage, organization, access, sharing and expiry tracking easier.</p>
        </aside>
      </div>
    </section>
  )
}
