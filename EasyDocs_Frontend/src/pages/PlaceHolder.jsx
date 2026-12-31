import { Link, useParams } from 'react-router-dom'
import { Logo } from '../components/Navbar.jsx'
import SectionPage from './SectionPage.jsx'

// Change this to your real support email.
const SUPPORT_EMAIL = 'support@example.com'

const PAGES = {
  'contact-us': {
    title: 'Contact Us',
    intro: 'Have a question or a problem? Write to us.',
    sections: [
      ['Email', SUPPORT_EMAIL],
      ['What to tell us', 'Say which page you were on, what you pressed and what message you saw.'],
      ['Keep your data safe', 'Never send your password or your documents by email.'],
    ],
  },
  'help-center': {
    title: 'Help Center',
    intro: 'Press a question to see the answer.',
    faq: true,
    sections: [
      ['How do I add a document?', 'Log in, open Upload, choose a PDF, JPG or PNG file up to 4 MB, and press Upload.'],
      ['How do I get an expiry reminder?', 'Add the expiry date when you upload. In Settings, choose 7, 30 or 60 days.'],
      ['How do I add my family?', 'Open Family, choose or make your family, then add a person using their email.'],
      ['How do I share a document?', 'Choose Shared when you upload, or share it later from your documents. Only the people you pick can see it.'],
      ['I deleted a document by mistake.', 'Open the Recycle Bin and restore it. Files there are removed for good after about 30 days.'],
    ],
  },
  'privacy-policy': {
    title: 'Privacy Policy',
    intro: 'EasyDocs is a student demo project. Please use sample documents only.',
    sections: [
      ['What we save', 'Your name, email, mobile number, the documents you upload and their details.'],
      ['Who can see your documents', 'You, and the family members you choose to share with. People who manage the server and database can also access stored data.'],
      ['Passwords', 'Passwords are stored in hashed form, not as plain text.'],
      ['Services we use', 'Vercel hosts the app and files, and MongoDB stores the records.'],
      ['Deleting', 'Deleted documents go to the Recycle Bin first, then are removed permanently.'],
    ],
  },
  'terms-and-conditions': {
    title: 'Terms and Conditions',
    intro: 'By using EasyDocs you agree to these simple rules.',
    sections: [
      ['Your files', 'Upload only documents you have the right to store and share.'],
      ['Your account', 'Keep your password secret and log out on shared computers.'],
      ['Reminders', 'Reminders are a help only. Check important expiry dates yourself.'],
      ['Demo service', 'This project may change or stop. Keep your original documents safe.'],
      ['Not a government service', 'EasyDocs is not connected to or approved by any government office.'],
    ],
  },
}

export default function Placeholder({ title }) {
  const { slug } = useParams()
  const page = PAGES[slug]

  if (!page) {
    const name = title || (slug || 'Page').replace(/-/g, ' ').replace(/\b\w/g, c => c.toUpperCase())
    return (
      <div className="placeholder">
        <Logo />
        <h1>{name}</h1>
        <p>This page is under development and will be connected soon.</p>
        <Link className="btn btn-primary" to="/">Back to home</Link>
      </div>
    )
  }

  return (
    <SectionPage>
      <section className="section">
        <div className={`container narrow info-page info-${slug}`}>
          <h1>{page.title}</h1>
          <p>{page.intro}</p>
          {page.sections.map(([heading, text]) =>
            page.faq ? (
              <details key={heading} className="info-card">
                <summary>{heading}</summary>
                <p>{text}</p>
              </details>
            ) : (
              <div key={heading} className="info-card">
                <h3>{heading}</h3>
                <p>{text}</p>
              </div>
            )
          )}
          <Link className="btn btn-primary" to="/">Back to home</Link>
        </div>
      </section>
    </SectionPage>
  )
}