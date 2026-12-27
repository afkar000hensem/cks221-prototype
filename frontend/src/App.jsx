import { useState } from 'react'
import '@fontsource/lexend/400.css'
import '@fontsource/lexend/600.css'
import './theme/theme.css'
import ChildHome from './child/ChildHome.jsx'
import PictureLogin from './child/PictureLogin.jsx'

function App() {
  const [child, setChild] = useState(null)

  if (!child) return <PictureLogin onLogin={setChild} />
  return <ChildHome name={child.name} onOpen={(id) => console.log('open', id)} />
}

export default App