import './App.css'
import { BrowserRouter, Routes, Route } from 'react-router-dom'
import Landing from './pages/Landing'
import Restyle from './pages/Restyle'
import Swipe from './pages/Swipe'
import GetStarted from './pages/GetStarted'
import Explore from './pages/Explore'
import Home from './pages/Home'
import Navbar from './Navbar'
import Login from './pages/Login'

export default function App() {
  return (
    <BrowserRouter>
      <Navbar />

      <main>
        <Routes>
          <Route path="/" element={<Landing />} />
          <Route path="/ReStyle" element={<Restyle />} />
          <Route path="/Swipe" element={<Swipe />} />
          <Route path="/Explore" element={<Explore />} />
          <Route path="/GetStarted" element={<GetStarted />} />
          <Route path="/Home" element={<Home />} />
          <Route path="/Login" element={<Login />} />
        </Routes>
      </main>
    </BrowserRouter>
  )
}
