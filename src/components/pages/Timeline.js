import 'react-vertical-timeline-component/style.min.css'
import styles from './Timeline.module.css'
import adminStyles from './Admin.module.css'

import { FaBirthdayCake, FaUserGraduate, FaBook, FaIndustry, FaPlaneArrival } from 'react-icons/fa'

import { useState, useEffect } from 'react'
import { collection, getDocs, query, orderBy, doc, updateDoc, deleteDoc, Timestamp } from 'firebase/firestore'
import { onAuthStateChanged } from 'firebase/auth'
import { db, auth } from '../../firebase'

import {
    VerticalTimeline,
    VerticalTimelineElement
} from 'react-vertical-timeline-component'

function Timeline() {
    const [items, setItems] = useState([])
    const [user, setUser] = useState(null)
    const [editingId, setEditingId] = useState(null)
    const [draft, setDraft] = useState({})
    const [message, setMessage] = useState('')
    const [selectedOption, setSelectedOption] = useState('tech')

    useEffect(() => {
        const q = query(collection(db, 'timeline'), orderBy('startdate', 'desc'))
        getDocs(q)
            .then(snap => setItems(snap.docs.map(d => ({ id: d.id, ...d.data() }))))
            .catch(err => console.log(err))
    }, [])

    useEffect(() => {
        return onAuthStateChanged(auth, u => setUser(u))
    }, [])

    function whickStyle(type) {
        const styleMap = {
            work: { background: "#06D6A0" },
            school: { background: "#F9C74F" },
            travel: { background: "#FF6347" },
            graduation: { background: "#00BFFF" },
            born: { background: "#9400D3" },
        }
        return styleMap[type] || {}
    }

    function whickIcon(type) {
        const iconMap = {
            work: <FaIndustry />,
            school: <FaBook />,
            travel: <FaPlaneArrival />,
            graduation: <FaUserGraduate />,
            born: <FaBirthdayCake />,
        }
        return iconMap[type] || null
    }

    function handleOptionChange(event) {
        setSelectedOption(event.target.value)
    }

    function startEdit(e) {
        setMessage('')
        setDraft({
            title: e.title,
            location: e.location,
            description: e.description,
            date: e.date,
            icon: e.icon,
            type: e.type,
            startdate: e.startdate ? e.startdate.toDate().toISOString().slice(0, 7) : ''
        })
        setEditingId(e.id)
    }

    function handleDraftChange(event) {
        setDraft({ ...draft, [event.target.name]: event.target.value })
    }

    function handleSave(id) {
        const data = {
            ...draft,
            startdate: Timestamp.fromDate(new Date(draft.startdate))
        }
        updateDoc(doc(db, 'timeline', id), data)
            .then(() => {
                const updated = items
                    .map(i => (i.id === id ? { ...i, ...data } : i))
                    .sort((a, b) => b.startdate.toMillis() - a.startdate.toMillis())
                setItems(updated)
                setEditingId(null)
            })
            .catch(() => setMessage('Something went wrong'))
    }

    function handleDelete(id) {
        if (!window.confirm('Delete this item?')) return
        deleteDoc(doc(db, 'timeline', id))
            .then(() => setItems(items.filter(i => i.id !== id)))
            .catch(() => setMessage('Something went wrong'))
    }

    const visible = items.filter(e =>
        selectedOption === 'everything' || e.type === selectedOption
    )

    return (
        <section className={styles.sectionTL}>
            <h1>Timeline</h1>
            <div className={styles.select}>
                <label>Select Option:</label>
                <select value={selectedOption} onChange={handleOptionChange}>
                    <option value="tech">I.T.</option>
                    <option value="profession">Profession</option>
                    <option value="education">Education</option>
                    <option value="everything">All</option>
                </select>
            </div>

            <VerticalTimeline className={styles.verti_timel}>
                {visible.map((e, i) => {
                    const position = i % 2 === 0 ? 'left' : 'right'
                    const side = position === 'left' ? styles.actions_left : styles.actions_right

                    return (
                        <VerticalTimelineElement
                            className={styles.verti_timel_ele}
                            key={e.id}
                            position={position}
                            date={e.date}
                            dateClassName={styles.date}
                            iconStyle={whickStyle(e.icon)}
                            icon={whickIcon(e.icon)}>
                            {user && editingId !== e.id && (
                                <div className={`${styles.actions} ${side}`}>
                                    <button className={styles.action_btn} onClick={() => startEdit(e)}>Edit</button>
                                    <button className={`${styles.action_btn} ${styles.delete_btn}`} onClick={() => handleDelete(e.id)}>Delete</button>
                                </div>
                            )}
                            {editingId === e.id ? (
                                <div className={adminStyles.form}>
                                    <input name="title" value={draft.title} onChange={handleDraftChange} />
                                    <input name="location" value={draft.location} onChange={handleDraftChange} />
                                    <textarea name="description" rows="4" value={draft.description} onChange={handleDraftChange} />
                                    <input name="date" value={draft.date} onChange={handleDraftChange} />
                                    <input name="startdate" type="month" value={draft.startdate} onChange={handleDraftChange} />
                                    <select name="icon" value={draft.icon} onChange={handleDraftChange}>
                                        <option value="work">work</option>
                                        <option value="school">school</option>
                                        <option value="graduation">graduation</option>
                                    </select>
                                    <select name="type" value={draft.type} onChange={handleDraftChange}>
                                        <option value="tech">tech</option>
                                        <option value="profession">profession</option>
                                        <option value="education">education</option>
                                    </select>
                                    <button className={adminStyles.btn} onClick={() => handleSave(e.id)}>Save</button>
                                    <button className={adminStyles.btn} onClick={() => setEditingId(null)}>Cancel</button>
                                    <p className={adminStyles.error}>{message}</p>
                                </div>
                            ) : (
                                <>
                                    <h3>{e.title}</h3>
                                    <h5>Location: {e.location}</h5>
                                    <p className={styles.pTime}>{e.description}</p>
                                </>
                            )}
                        </VerticalTimelineElement>
                    )
                })}
            </VerticalTimeline>
        </section >
    )
}

export default Timeline