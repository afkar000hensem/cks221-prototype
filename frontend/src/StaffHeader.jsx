import './staff.css'

export default function StaffHeader() {
  const name = sessionStorage.getItem('name') || ''
  const isAdmin = sessionStorage.getItem('role') === 'admin'

  function logOut() {
    sessionStorage.clear()
    window.location.assign('/login')
  }

  return (
    <header className="staff-header">
      <h1>
        Hello {isAdmin ? 'Admin' : 'Teacher'} {name}! Welcome to your {isAdmin ? 'Panel' : 'Dashboard'}!
      </h1>
      <button onClick={logOut}>Log out</button>
    </header>
  )
}