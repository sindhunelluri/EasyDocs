import { Lock, Users, Zap, BellRing, Search, Languages, Eye, Download, Pencil, Trash2, Upload, FolderTree, Check } from 'lucide-react'
const langs = ['English','Hindi','Telugu','Tamil','Kannada','Malayalam','Bengali','Marathi','Gujarati','Punjabi','Odia','Assamese','Urdu']
const steps = ['Open EasyDocs on your phone', 'Find the Identity Documents category', 'Select Aadhaar Card', 'View or download it', 'Upload it to the job application website']

export default function Features() {
  return (
    <section id="features" className="section alt">
      <div className="container">
        <div className="section-head"><h2>Everything You Need to Manage Your Documents</h2></div>

        <div className="feature">
          <div className="feature-text">
            <span className="icon-tile"><Lock size={24} /></span>
            <h3>Secure Document Storage</h3>
            <p>Upload PDF, JPG and PNG files. Files are stored in private cloud storage with controlled access.</p>
            <ul className="ticks">
              {[[Upload,'Upload documents'],[Eye,'View documents'],[Download,'Download documents'],[Pencil,'Edit document details'],[Trash2,'Delete documents'],[FolderTree,'Organize into categories']].map(([I,t]) => <li key={t}><I size={18} />{t}</li>)}
            </ul>
          </div>
          <div className="panel">
            <div className="file-row"><b>PDF</b> Degree Certificate <em>Education</em></div>
            <div className="file-row"><b>JPG</b> Electricity Bill <em>Bills</em></div>
            <div className="file-row"><b>PNG</b> Insurance Policy <em>Insurance</em></div>
          </div>
        </div>

        <div className="feature flip-row">
          <div className="feature-text">
            <span className="icon-tile"><Users size={24} /></span>
            <h3>Family Document Management</h3>
            <p>One family owner creates the family space and invites members, who accept the invitation. Roles and permissions control what each person can do.</p>
            <p className="note"><strong>Privacy rule:</strong> when uploading, the uploader chooses Private or Shared. Private documents are accessible only to their uploader. Shared documents are accessible only to the selected family members. The family owner does not automatically see members' private documents.</p>
          </div>
          <div className="panel">
            <div className="file-row"><Lock size={16} /> Passport <em className="tag-private">Private</em></div>
            <div className="file-row"><Users size={16} /> Health Insurance <em className="tag-shared">Shared with 2 members</em></div>
          </div>
        </div>

        <div className="feature spotlight">
          <div className="feature-text">
            <span className="icon-tile"><Zap size={24} /></span>
            <h3>Quick Document Access and Sharing</h3>
            <p>An HR team asks for your Aadhaar card. Instead of searching WhatsApp, phone galleries or physical files:</p>
            <ol className="flow">{steps.map(s => <li key={s}>{s}</li>)}</ol>
            <p>You can also share copies through WhatsApp, Gmail and other supported apps. The mobile app will use the native Android/iOS sharing system. The website uses browser sharing where supported, with a download fallback.</p>
          </div>
        </div>

        <div className="feature flip-row">
          <div className="feature-text">
            <span className="icon-tile"><BellRing size={24} /></span>
            <h3>Warranty and Expiry Reminders</h3>
            <p>Upload warranty cards and purchase bills, then enter the product name, purchase date, warranty duration and expiry date. The same system supports insurance renewal, passport expiry, driving licence expiry and other important dates. See the full reminder timeline below.</p>
          </div>
          <div className="panel"><div className="file-row"><b>Alert</b> Refrigerator warranty <em>10 Jan 2027</em></div></div>
        </div>

        <div className="feature">
          <div className="feature-text">
            <span className="icon-tile"><Search size={24} /></span>
            <h3>Document Organization and Search</h3>
            <p>Find any document by name, category, upload date or uploader/family member.</p>
          </div>
          <div className="panel"><label className="search-demo"><Search size={16} /><input aria-label="Search preview" placeholder="Search documents…" readOnly /></label></div>
        </div>

        <div className="feature flip-row">
          <div className="feature-text">
            <span className="icon-tile"><Languages size={24} /></span>
            <h3>Multilingual Support</h3>
            <p>EasyDocs aims to support multiple Indian languages. Choose your preferred language during registration and change it later in settings.</p>
          </div>
          <div className="chips" aria-label="Planned languages">{langs.map(l => <span key={l} className="chip"><Check size={13} />{l}</span>)}</div>
        </div>
      </div>
    </section>
  )
}
