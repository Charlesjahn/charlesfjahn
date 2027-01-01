import { useState, useEffect } from 'react'
import { doc, getDoc, setDoc } from 'firebase/firestore'
import { onAuthStateChanged } from 'firebase/auth'
import { db, auth } from '../../firebase'

import styles from './Home.module.css'
import adminStyles from './Admin.module.css'
import myImg from '../../img/me/me_thinking.png'

import Img from '../layout/Img'

const defaults = {
    greeting: 'Hello World!',
    about1: 'Originally from Brazil and currently based in Ireland for the past 8 years. Confident and competent in all basic IT fundamentals including the use of IT software. Dedicated individual committed to achieving my goals and building a successful future.',
    about2: 'Enthusiastic about my journey as a Software Engineer, actively advancing my proficiency in a range of technologies—Unity, C#, React, HTML, CSS, JavaScript, Node.js, SpringBoots, Java, Python. Continually exploring new languages and frameworks to broaden my expertise.'
}

function Home() {
    const [content, setContent] = useState(defaults)
    const [draft, setDraft] = useState(defaults)
    const [editing, setEditing] = useState(false)
    const [user, setUser] = useState(null)
    const [message, setMessage] = useState('')

    useEffect(() => {
        getDoc(doc(db, 'site', 'home'))
            .then(snap => {
                if (snap.exists()) setContent({ ...defaults, ...snap.data() })
            })
            .catch(err => console.log(err))
    }, [])

    useEffect(() => {
        return onAuthStateChanged(auth, u => setUser(u))
    }, [])

    function startEdit() {
        setDraft(content)
        setMessage('')
        setEditing(true)
    }

    function handleChange(e) {
        setDraft({ ...draft, [e.target.name]: e.target.value })
    }

    function handleSave() {
        setDoc(doc(db, 'site', 'home'), draft)
            .then(() => {
                setContent(draft)
                setEditing(false)
            })
            .catch(() => setMessage('Something went wrong'))
    }

    return (
        <section className={styles.section}>
            <div className={styles.text_home}>

                {editing ? (
                    <div className={adminStyles.form}>
                        <textarea name="greeting" rows="1" value={draft.greeting}
                            onChange={handleChange} />
                        <textarea name="about1" rows="6" value={draft.about1}
                            onChange={handleChange} />
                        <textarea name="about2" rows="6" value={draft.about2}
                            onChange={handleChange} />
                        <button className={adminStyles.btn} onClick={handleSave}>Save</button>
                        <button className={adminStyles.btn} onClick={() => setEditing(false)}>Cancel</button>
                        <p className={adminStyles.error}>{message}</p>
                    </div>
                ) : (
                    <>
                        <h1>{content.greeting}</h1>

                        <p>My name is </p>

                        <div className={styles.full_name}>
                            <h2 className={styles.name}>Charles </h2>
                            <h2 className={styles.sename}>Franklin </h2>
                            <h2 className={styles.suname}>Jahn</h2>
                        </div>

                        <p>{content.about1}</p>
                        <p>{content.about2}</p>

                        {user && (
                            <button className={adminStyles.btn} onClick={startEdit}>Edit</button>
                        )}
                    </>
                )}

                <div className={styles.divbtn}>
                    <a href="https://drive.google.com/file/d/1v8Rri8kGt_0lNrNorcaRr7a0pkx69cx6/view?usp=sharing" download="CharlesJahnCV.pdf" rel="noopener noreferrer">Download CV</a>
                </div>
            </div>

            <div className={styles.img_div}>
                <Img src={myImg} alt={"Myself"} />
            </div>

        </section>
    )
}

export default Home