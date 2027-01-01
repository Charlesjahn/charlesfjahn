import { useState, useEffect } from 'react'
import { signInWithEmailAndPassword, signOut, onAuthStateChanged } from 'firebase/auth'
import { collection, addDoc, Timestamp } from 'firebase/firestore'
import { auth, db } from '../../firebase'
import styles from './Admin.module.css'

const emptyTimeline = {
    title: '',
    location: '',
    description: '',
    date: '',
    startdate: '',
    icon: 'work',
    type: 'tech'
}

const emptyProject = {
    name: '',
    description: '',
    type: 'javascript',
    code: '',
    live: '',
    order: ''
}

function Admin() {
    const [user, setUser] = useState(null)
    const [email, setEmail] = useState('')
    const [password, setPassword] = useState('')
    const [error, setError] = useState('')
    const [form, setForm] = useState(emptyTimeline)
    const [projectForm, setProjectForm] = useState(emptyProject)
    const [showForm, setShowForm] = useState(false)
    const [showProjectForm, setShowProjectForm] = useState(false)
    const [message, setMessage] = useState('')

    useEffect(() => {
        return onAuthStateChanged(auth, u => setUser(u))
    }, [])

    function handleLogin(e) {
        e.preventDefault()
        setError('')
        signInWithEmailAndPassword(auth, email, password)
            .catch(() => setError('Wrong email or password'))
    }

    function handleChange(e) {
        setForm({ ...form, [e.target.name]: e.target.value })
    }

    function handleProjectChange(e) {
        setProjectForm({ ...projectForm, [e.target.name]: e.target.value })
    }

    function handleAdd(e) {
        e.preventDefault()
        setMessage('')
        addDoc(collection(db, 'timeline'), {
            title: form.title,
            location: form.location,
            description: form.description,
            date: form.date,
            icon: form.icon,
            type: form.type,
            startdate: Timestamp.fromDate(new Date(form.startdate))
        })
            .then(() => {
                setMessage('Timeline item added!')
                setForm(emptyTimeline)
                setShowForm(false)
            })
            .catch(() => setMessage('Something went wrong'))
    }

    function handleAddProject(e) {
        e.preventDefault()
        setMessage('')
        addDoc(collection(db, 'projects'), {
            name: projectForm.name.trim(),
            description: projectForm.description,
            type: projectForm.type,
            code: projectForm.code.trim(),
            live: projectForm.live.trim(),
            order: Date.now()
        })
            .then(() => {
                setMessage('Project added!')
                setProjectForm(emptyProject)
                setShowProjectForm(false)
            })
            .catch(() => setMessage('Something went wrong'))
    }

    if (!user) {
        return (
            <section className={styles.admin}>
                <h1>Admin</h1>
                <form className={styles.form} onSubmit={handleLogin}>
                    <input type="email" placeholder="Email" value={email}
                        onChange={e => setEmail(e.target.value)} />
                    <input type="password" placeholder="Password" value={password}
                        onChange={e => setPassword(e.target.value)} />
                    <button className={styles.btn} type="submit">Login</button>
                </form>
                <p className={styles.error}>{error}</p>
            </section>
        )
    }

    return (
        <section className={styles.admin}>
            <h1>Admin</h1>
            <p>Logged in as {user.email}</p>

            <button className={styles.btn} onClick={() => setShowForm(!showForm)}>
                {showForm ? 'Cancel' : 'Add timeline item'}
            </button>

            {showForm && (
                <form className={styles.form} onSubmit={handleAdd}>
                    <input name="title" placeholder="Title" value={form.title}
                        onChange={handleChange} required />
                    <input name="location" placeholder="Location" value={form.location}
                        onChange={handleChange} required />
                    <textarea name="description" placeholder="Description" rows="4"
                        value={form.description} onChange={handleChange} required />
                    <input name="date" placeholder="Date text, e.g. May 2020 - June 2021"
                        value={form.date} onChange={handleChange} required />
                    <label>Start date (used for ordering)</label>
                    <input name="startdate" type="month" value={form.startdate}
                        onChange={handleChange} required />
                    <select name="icon" value={form.icon} onChange={handleChange}>
                        <option value="work">work</option>
                        <option value="school">school</option>
                        <option value="graduation">graduation</option>
                    </select>
                    <select name="type" value={form.type} onChange={handleChange}>
                        <option value="tech">tech</option>
                        <option value="profession">profession</option>
                        <option value="education">education</option>
                    </select>
                    <button className={styles.btn} type="submit">Add item</button>
                </form>
            )}

            <button className={styles.btn} onClick={() => setShowProjectForm(!showProjectForm)}>
                {showProjectForm ? 'Cancel' : 'Add project'}
            </button>

            {showProjectForm && (
                <form className={styles.form} onSubmit={handleAddProject}>
                    <input name="name" placeholder="Name (same as the image file)"
                        value={projectForm.name} onChange={handleProjectChange} required />
                    <textarea name="description" placeholder="Description" rows="3"
                        value={projectForm.description} onChange={handleProjectChange} required />
                    <select name="type" value={projectForm.type} onChange={handleProjectChange}>
                        <option value="javascript">javascript</option>
                        <option value="react">react</option>
                        <option value="python">python</option>
                        <option value="java">java</option>
                        <option value="unity">unity</option>
                    </select>
                    <input name="code" placeholder="Code link (GitHub)"
                        value={projectForm.code} onChange={handleProjectChange} required />
                    <input name="live" placeholder="Live link (optional)"
                        value={projectForm.live} onChange={handleProjectChange} />
                    <button className={styles.btn} type="submit">Add project</button>
                </form>
            )}

            <p>{message}</p>

            <button className={styles.btn} onClick={() => signOut(auth)}>Logout</button>
        </section>
    )
}

export default Admin