import { useState } from 'react'
import '@fontsource/lexend/400.css'
import '@fontsource/lexend/600.css'
import './theme/theme.css'

import ChildHome from './child/ChildHome.jsx'
import LoginPage from './LoginPage.jsx'
import ActivityRunner from './activities/ActivityRunner.jsx'
import { getActivity } from './activities/ActivityRegistry.js'

function App() {
  const [openId, setOpenId] = useState(null)
  if (window.location.pathname === '/login') {
    return <LoginPage />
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

  return <ChildHome name="Aina" onOpen={setOpenId} />
}

export default App