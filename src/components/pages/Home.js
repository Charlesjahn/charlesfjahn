import { useState, useEffect } from 'react'
import { doc, getDoc, setDoc } from 'firebase/firestore'
import { onAuthStateChanged } from 'firebase/auth'
import { db, auth } from '../../firebase'

import styles from './Home.module.css'
import adminStyles from './Admin.module.css'
import myImg from '../../img/me/me_thinking.png'

import Img from '../layout/Img'

const defaults = {
    greeting: "Hi, I'm Charles.",
    headline: 'Software Engineer based in Ireland',
    about1: 'Originally from Brazil, living in Ireland for the past 9 years. I work with React, JavaScript, Java, Python, C# and Unity, and I keep learning new technologies.',
    about2: ''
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
                        <input name="greeting" value={draft.greeting} onChange={handleChange} />
                        <input name="headline" value={draft.headline} onChange={handleChange} />
                        <textarea name="about1" rows="5" value={draft.about1} onChange={handleChange} />
                        <textarea name="about2" rows="3" value={draft.about2} onChange={handleChange} />
                        <button className={adminStyles.btn} onClick={handleSave}>Save</button>
                        <button className={adminStyles.btn} onClick={() => setEditing(false)}>Cancel</button>
                        <p className={adminStyles.error}>{message}</p>
                    </div>
                ) : (
                    <>
                        <h1 className={styles.greeting}>{content.greeting}</h1>
                        <h2 className={styles.headline}>{content.headline}</h2>
                        <p>{content.about1}</p>
                        {content.about2 && <p>{content.about2}</p>}
                    </>
                )}

                <div className={styles.divbtn}>
                    <a href="https://drive.google.com/file/d/1v8Rri8kGt_0lNrNorcaRr7a0pkx69cx6/view?usp=sharing" target="_blank" rel="noopener noreferrer">Download CV</a>
                    {user && !editing && (
                        <button className={adminStyles.btn} onClick={startEdit}>Edit</button>
                    )}
                </div>
            </div>

            <div className={styles.img_div}>
                <Img src={myImg} alt="Charles Franklin Jahn" />
            </div>
        </section>
    )
}

export default Home