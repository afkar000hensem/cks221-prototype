import { useEffect, useState } from 'react'
import '@fontsource/lexend/400.css'
import '@fontsource/lexend/600.css'
import './theme/theme.css'
import './progress/progress.css'
import ChildHome from './child/ChildHome.jsx'
import PracticeDemo from './progress/PracticeDemo.jsx'
import TeacherDashboard from './progress/TeacherDashboard.jsx'

// Temporary hash routing. #teacher has no login until Person 2's auth is added.
function App() {
  const [page, setPage] = useState(window.location.hash)

  useEffect(() => {
    const update = () => setPage(window.location.hash)
    window.addEventListener('hashchange', update)
    return () => window.removeEventListener('hashchange', update)
  }, [])

  if (page === '#teacher') return <TeacherDashboard />
  if (page === '#practice') return <PracticeDemo />
  return <ChildHome name="Aina" onOpen={(id) => {
    if (id === 'phonics') window.location.hash = 'practice'
  }} />
}

export default App
