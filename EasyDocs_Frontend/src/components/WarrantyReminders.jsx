import { Bell, Package } from 'lucide-react'
const marks = [['14 days before', 'Early heads-up'], ['7 days before', 'Check your warranty details'], ['2 days before', 'Final reminder'], ['Expiry date', 'Warranty ends today']]
export default function WarrantyReminders() {
  return (
    <section id="warranty" className="section warranty">
      <div className="container warranty-grid">
        <div>
          <h2>Never Miss an Important Expiry Date.</h2>
          <p>Upload your warranty card and purchase bill, enter the product details, and EasyDocs reminds you before the warranty ends. The same system can track insurance renewals, passport expiry and driving licence expiry.</p>
          <div className="toast" role="status"><Bell size={20} /><span>Your refrigerator warranty expires in 7 days. Check your warranty details before it expires.</span></div>
        </div>
        <div className="warranty-card">
          <div className="wc-head"><Package size={22} /><b>Refrigerator</b></div>
          <dl>
            <div><dt>Purchase date</dt><dd>10 January 2026</dd></div>
            <div><dt>Warranty period</dt><dd>1 Year</dd></div>
            <div><dt>Expiry date</dt><dd>10 January 2027</dd></div>
          </dl>
          <ol className="timeline">
            {marks.map(([a, b]) => <li key={a}><strong>{a}</strong><span>{b}</span></li>)}
          </ol>
        </div>
      </div>
    </section>
  )
}
