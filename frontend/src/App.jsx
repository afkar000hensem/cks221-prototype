import { useState } from 'react'
import '@fontsource/lexend/400.css'
import '@fontsource/lexend/600.css'
import './theme/theme.css'

import ChildHome from './child/ChildHome.jsx'
import LoginPage from './LoginPage.jsx'
import ChildLogin from './ChildLogin.jsx'
import ActivityRunner from './activities/ActivityRunner.jsx'
import { getActivity } from './activities/ActivityRegistry.js'
import AdminUsers from './AdminUsers.jsx'

function App() {
  const [openId, setOpenId] = useState(null)
  const [child, setChild] = useState(null)

  if (window.location.pathname === '/login') {
    return <LoginPage />
  }

  if (window.location.pathname === '/admin') {
    return <AdminUsers />
  }

  if (!child) {
    return <ChildLogin onLogin={setChild} />
  }

  if (openId) {
    const activity = getActivity(openId)

    if (activity) {
      return (
        <ActivityRunner
          activity={activity}
          onBack={() => setOpenId(null)}
        />
      )
    }

    return (
      <main className="screen" style={{ textAlign: 'center' }}>
        <h1>Coming soon: {openId}</h1>
        <button onClick={() => setOpenId(null)}>
          Back
        </button>
      </main>
    )
  }

  return <ChildHome name={child.name} onOpen={setOpenId} />
}

export default App