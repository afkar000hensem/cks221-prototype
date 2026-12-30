import { useLanguage } from './child/lang.jsx'
import './staff.css'

export default function StaffHeader() {
  const { t, toggle, button } = useLanguage()
  const name = sessionStorage.getItem('name') || ''
  const isAdmin = sessionStorage.getItem('role') === 'admin'

  function logOut() {
    sessionStorage.clear()
    window.location.assign('/login')
  }

  return (
    <header className="staff-header">
      <h1>{isAdmin ? t.adminGreeting(name) : t.teacherGreeting(name)}</h1>
      <div>
        <button onClick={toggle}>🌐 {button}</button>
        <button onClick={logOut}>🚪 {t.logout}</button>
      </div>
    </header>
  )
}
