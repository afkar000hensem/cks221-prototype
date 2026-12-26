import '@fontsource/lexend/400.css'
import '@fontsource/lexend/600.css'
import './theme/theme.css'
import ChildHome from './child/ChildHome.jsx'

function App() {
  return <ChildHome name="Aina" onOpen={(id) => console.log('open', id)} />
}

export default App