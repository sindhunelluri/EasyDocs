import { useState } from 'react'
import { ChevronDown } from 'lucide-react'
const faqs = [
  ['What is EasyDocs?', 'EasyDocs is a secure, multilingual document management platform for individuals and families in India to store, organize, access and share important documents.'],
  ['What types of documents can I upload?', 'Identity, education, bills, insurance, warranty, property, medical and other documents, as PDF, JPG or PNG files.'],
  ['Can I access my documents on my mobile phone?', 'Yes. EasyDocs will be available on the website and as a mobile application.'],
  ['Can I share documents through WhatsApp?', 'Yes. The mobile app will use the native Android/iOS share sheet, so you can send copies through WhatsApp, Gmail and other apps.'],
  ['Can I create a family account?', 'Yes. One person creates a family space as the owner and invites family members, who accept the invitation to join.'],
  ['Are my documents private?', 'Documents are Private or Shared. Private documents are visible only to the uploader. Shared documents are visible only to the family members you select.'],
  ['How do warranty reminders work?', 'Enter the product name, purchase date, warranty duration and expiry date. You are reminded 14, 7 and 2 days before expiry, and on the expiry date.'],
  ['Does EasyDocs support Indian languages?', 'EasyDocs aims to support many Indian languages, including Hindi, Telugu, Tamil, Kannada, Malayalam, Bengali and more. You choose one at registration and can change it in settings.'],
  ['Can I access documents offline?', 'In the mobile app you will be able to keep selected documents available offline. Changes sync when internet connectivity returns.'],
  ['Can I download my saved documents?', 'Yes. You can download any document you have access to.'],
]
export default function FAQ() {
  const [open, setOpen] = useState(0)
  return (
    <section id="faq" className="section">
      <div className="container narrow">
        <div className="section-head"><h2>Frequently Asked Questions</h2></div>
        <div className="faq">
          {faqs.map(([q, a], i) => (
            <div key={q} className={`faq-item ${open === i ? 'open' : ''}`}>
              <h3>
                <button id={`faq-b-${i}`} aria-expanded={open === i} aria-controls={`faq-p-${i}`} onClick={() => setOpen(open === i ? -1 : i)}>
                  {q}<ChevronDown size={20} />
                </button>
              </h3>
              <div id={`faq-p-${i}`} role="region" aria-labelledby={`faq-b-${i}`} className="faq-panel"><div><p>{a}</p></div></div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
