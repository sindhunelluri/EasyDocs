import { Globe, Smartphone, Download, Share2, WifiOff, RefreshCw, Lock } from 'lucide-react'
const items = [[Globe,'Web access'],[Smartphone,'Mobile access'],[Download,'Quick downloads'],[Share2,'External sharing'],[WifiOff,'Selected offline documents'],[RefreshCw,'Sync when internet returns']]
export default function AccessAnywhere() {
  return (
    <section id="access" className="section">
      <div className="container access-grid">
        <div className="devices" aria-hidden="true">
          <div className="laptop"><div className="screen"><Lock size={16} /> EasyDocs<i /><i /><i className="s" /></div><div className="base" /></div>
          <div className="phone mini"><div className="phone-top"><Lock size={12} /> Vault</div><div className="vault-row">Identity</div><div className="vault-row">Education</div></div>
        </div>
        <div>
          <h2>Your Documents, Always Within Reach.</h2>
          <p>Use EasyDocs on the website and the mobile application, whichever is closer.</p>
          <ul className="ticks two">{items.map(([I, t]) => <li key={t}><I size={18} />{t}</li>)}</ul>
        </div>
      </div>
    </section>
  )
}
