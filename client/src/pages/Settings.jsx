import { useState } from 'react'
import { Bell, CheckCircle2, LockKeyhole, Save, ScanLine } from 'lucide-react'
import { Button } from '../components/ui/Button'

const SETTINGS_STORAGE_KEY = 'handvein.systemSettings'
const DEFAULT_SETTINGS = {
  notifications: true,
  autoLock: true,
  autoLockMinutes: '10',
  verificationMode: 'simulation',
}

function readSettings() {
  try {
    const savedSettings = window.localStorage.getItem(SETTINGS_STORAGE_KEY)
    if (!savedSettings) return DEFAULT_SETTINGS

    const parsedSettings = JSON.parse(savedSettings)
    return { ...DEFAULT_SETTINGS, ...parsedSettings }
  } catch (error) {
    console.error('Unable to read saved Hand Vein settings from localStorage.', error)
    return DEFAULT_SETTINGS
  }
}

export default function Settings() {
  const [settings, setSettings] = useState(readSettings)
  const [message, setMessage] = useState('')
  const [saveError, setSaveError] = useState('')

  function updateSetting(name, value) {
    setSettings((current) => ({ ...current, [name]: value }))
    setMessage('')
  }

  function saveSettings(event) {
    event.preventDefault()
    try {
      window.localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(settings))
      setSaveError('')
      setMessage('Settings saved in this browser.')
    } catch (error) {
      console.error('Unable to save Hand Vein settings to localStorage.', error)
      setSaveError('Settings could not be saved in this browser. Check available storage and try again.')
      setMessage('')
    }
  }

  return (
    <main className="dashboard-main">
      <div className="dashboard-content feature-page">
        <div className="page-heading">        <div><span className="eyebrow"><span className="eyebrow-line" /> WORKSPACE PREFERENCES</span><h1>Settings</h1><p>Change simple system settings.</p></div></div>
        <form className="card settings-card" onSubmit={saveSettings}>
          <section className="settings-section">
            <div className="settings-section-heading"><span className="settings-icon"><Bell size={17} /></span><div><h2>Notifications</h2><p>Turn system messages on or off.</p></div></div>
            <label className="setting-row">
              <span><strong>System messages</strong><small>Show messages in the app.</small></span>
              <input type="checkbox" checked={settings.notifications} onChange={(event) => updateSetting('notifications', event.target.checked)} />
            </label>
          </section>
          <section className="settings-section">
            <div className="settings-section-heading"><span className="settings-icon"><LockKeyhole size={17} /></span><div><h2>Auto lock</h2><p>Choose when the app should lock.</p></div></div>
            <label className="setting-row">
              <span><strong>Turn on auto lock</strong><small>This setting is saved in this browser only.</small></span>
              <input type="checkbox" checked={settings.autoLock} onChange={(event) => updateSetting('autoLock', event.target.checked)} />
            </label>
            <label className="setting-select-row" htmlFor="auto-lock-minutes"><span><strong>Lock after</strong><small>Choose a time.</small></span>
              <select id="auto-lock-minutes" value={settings.autoLockMinutes} disabled={!settings.autoLock} onChange={(event) => updateSetting('autoLockMinutes', event.target.value)}>
                <option value="5">5 minutes</option><option value="10">10 minutes</option><option value="15">15 minutes</option><option value="30">30 minutes</option>
              </select>
            </label>
          </section>
          <section className="settings-section">
            <div className="settings-section-heading"><span className="settings-icon"><ScanLine size={17} /></span><div><h2>Verification</h2><p>Verification is a simulation.</p></div></div>
            <div className="setting-mode"><span><strong>Demo mode</strong><small>No hand vein scanner is connected.</small></span><span className="mode-pill">Active</span></div>
          </section>
          <div className="settings-actions">
            {message && <span className="form-success" role="status"><CheckCircle2 size={16} />Settings saved.</span>}
            {saveError && <span className="form-alert" role="alert">Could not save settings. Try again.</span>}
            <Button type="submit" variant="primary"><Save size={15} /> Save settings</Button>
          </div>
        </form>
      </div>
    </main>
  )
}
