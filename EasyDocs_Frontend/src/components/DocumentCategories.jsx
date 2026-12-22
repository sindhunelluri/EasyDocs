import {
  CreditCard, GraduationCap, Receipt, ShieldPlus, Package, Home, HeartPulse, FolderOpen, ChevronRight,
  Fingerprint, BookOpen, Car,
} from 'lucide-react'

const cats = [
  [CreditCard, 'Identity Documents', 'Aadhaar, PAN, voter ID, passport, ration card and driving licence.'],
  [GraduationCap, 'Education Documents', 'Marksheets, degree certificates and educational records.'],
  [Receipt, 'Bills', 'Electricity bills, mobile bills, purchase receipts and other bills.'],
  [ShieldPlus, 'Insurance', 'Health, life and vehicle insurance policies.'],
  [Package, 'Warranty', 'Product warranty cards, purchase bills and service records.'],
  [Home, 'Property', 'Land and house documents.'],
  [HeartPulse, 'Medical', 'Medical reports and prescriptions.'],
  [FolderOpen, 'Others', 'Other important personal documents.'],
]

const common = [
  [Fingerprint, 'Aadhaar Card'],
  [CreditCard, 'PAN Card'],
  [BookOpen, 'Passport'],
  [Car, 'Driving Licence'],
  [GraduationCap, 'Marksheets'],
  [ShieldPlus, 'Insurance Policy'],
  [Package, 'Warranty Card'],
]

export default function DocumentCategories() {
  return (
    <section id="categories" className="section cats-section">
      <div className="container">
        <div className="trending">
          <h3>Commonly stored</h3>
          <ul>{common.map(([Icon, c]) => <li key={c}><Icon size={16} />{c}</li>)}</ul>
        </div>
        <div className="section-head center">
          <h2>Everything Important, Organized in One Place</h2>
          <p>Keep all your essential documents organized with dedicated categories.</p>
        </div>
        <ul className="pill-grid">
          {cats.map(([Icon, t, d]) => (
            <li key={t} className="pill-cat">
              <span className="pill-icon"><Icon size={22} /></span>
              <div><h3>{t}</h3><p>{d}</p></div>
              <ChevronRight size={20} className="pill-chev" aria-hidden="true" />
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}