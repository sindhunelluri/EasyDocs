import { Crown, ShieldCheck, User, Lock, Users } from 'lucide-react'
const roles = [
  [Crown, 'Family owner', 'Creates the family space, invites members and manages membership.'],
  [ShieldCheck, 'Family admin', 'Helps manage members and shared documents based on permissions.'],
  [User, 'Family member', 'Keeps personal documents private and shares selected ones.'],
]
export default function FamilyManagement() {
  return (
    <section id="family" className="section alt">
      <div className="container">
        <div className="section-head">
          <h2>Manage Your Family's Documents Together</h2>
          <p>Create a family space, invite your loved ones and manage documents while maintaining individual privacy.</p>
        </div>
        <div className="family-grid">
          <div className="family-art" aria-label="Family members and document access">
            <div className="avatars">
              {['Owner', 'Admin', 'Member', 'Member'].map((r, i) => (
                <div key={i} className={`avatar a${i}`}><User size={26} /><span>{r}</span></div>
              ))}
            </div>
            <div className="access">
              <div className="access-row"><Lock size={18} /><span>Personal ID scan</span><em className="tag-private">Private · only uploader</em></div>
              <div className="access-row"><Users size={18} /><span>Home insurance policy</span><em className="tag-shared">Shared · selected members</em></div>
            </div>
          </div>
          <ul className="roles">
            {roles.map(([Icon, t, d]) => <li key={t}><span className="icon-tile sm"><Icon size={20} /></span><div><h3>{t}</h3><p>{d}</p></div></li>)}
            <li className="note-li"><p>The family owner does not automatically have access to every member's private documents.</p></li>
          </ul>
        </div>
      </div>
    </section>
  )
}
