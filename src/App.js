import { BrowserRouter as Router, Routes, Route } from 'react-router-dom'
import React from 'react'

import NavBar from './components/navbar/NavBar'
import Footer from './components/footer/Footer'

import Home from './components/pages/Home'
import Timeline from './components/pages/Timeline'
import Projects from './components/pages/Projects'
import Container from './components/layout/Container'
import Admin from './components/pages/Admin'

function App() {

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

        <Footer/>

      </Router>
    </React.Fragment>
  );
}

export default App;
