import { BrowserRouter as Router, Routes, Route } from 'react-router-dom'
import React from 'react'

import NavBar from './components/navbar/NavBar'
import Footer from './components/footer/Footer'
import { useEffect } from 'react'
import { doc, getDoc } from 'firebase/firestore'
import { db } from './firebase'
import Home from './components/pages/Home'
import Timeline from './components/pages/Timeline'
import Projects from './components/pages/Projects'
import Container from './components/layout/Container'
import Admin from './components/pages/Admin'

function App() {
  useEffect(() => {
    const saved = localStorage.getItem('theme')
    if (saved) document.documentElement.dataset.theme = saved

    getDoc(doc(db, 'site', 'settings'))
      .then(snap => {
        if (snap.exists() && snap.data().theme) {
          document.documentElement.dataset.theme = snap.data().theme
          localStorage.setItem('theme', snap.data().theme)
        }
      })
      .catch(err => console.log(err))
  }, [])
  return (

    <React.Fragment>
      <Router>
        <NavBar />
        <Container>
          <Routes>

            <Route path="/" element={<Home />} />

            <Route path="/timeline" element={<Timeline />} />

            <Route path="/projects" element={<Projects />} />

            <Route path="/Admin" element={<Admin />} />

          </Routes>
        </Container>

        <Footer />

      </Router>
    </React.Fragment>
  );
}

export default App;
