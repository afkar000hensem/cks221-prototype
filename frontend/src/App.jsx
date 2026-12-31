import { useEffect, useState } from 'react'
import '@fontsource/lexend/400.css'
import '@fontsource/lexend/600.css'
import './theme/theme.css'
import './progress/progress.css'
import ChildHome from './child/ChildHome.jsx'
import Rewards from './child/Rewards.jsx'
import LoginPage from './LoginPage.jsx'
import ChildLogin from './child/PictureLogin.jsx'
import ActivityLoader from './activities/ActivityLoader.jsx'
import { getActivity } from './activities/ActivityRegistry.js'
import AdminPanel from './AdminPanel.jsx'
import PracticeDemo from './progress/PracticeDemo.jsx'
import TeacherDashboard from './progress/TeacherDashboard.jsx'

// Temporary hash routing. #teacher has no login until Person 2's auth is added.
function App() {
  const [page, setPage] = useState(window.location.hash)
  const [openId, setOpenId] = useState(null)
  const [child, setChild] = useState(null)

  useEffect(() => {
    const update = () => setPage(window.location.hash)
    window.addEventListener('hashchange', update)
    return () => window.removeEventListener('hashchange', update)
  }, [])

  if (window.location.pathname === '/login') {
    return <LoginPage />
  }

  if (window.location.pathname === '/admin') {
    return <AdminPanel />
  }

  if (page === '#teacher') return <TeacherDashboard />

  if (!child) {
    return <ChildLogin onLogin={setChild} />
  }

  if (page === '#teacher') return <TeacherDashboard />
  if (page === '#practice') return <PracticeDemo />

  if (openId === 'rewards') return <Rewards onBack={() => setOpenId(null)} />
  if (openId) {
    const activity = getActivity(openId)

    if (activity) {
      return <ActivityLoader key={openId} id={openId} onBack={() => setOpenId(null)} />
    }

    return (
      <main className="screen" style={{ textAlign: 'center' }}>
        <h1>Coming soon: {openId}</h1>
        <button onClick={() => setOpenId(null)}>Back</button>
      </main>
    )
  }

  return (
    <ChildHome
      name={child.name}
      onOpen={setOpenId}
      onLogout={() => { localStorage.removeItem('token'); setChild(null) }}
    />
  )
}

export default App