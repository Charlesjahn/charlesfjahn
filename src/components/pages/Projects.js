import 'react-vertical-timeline-component/style.min.css'
import styles from './Projects.module.css'
import { collection, getDocs, query, orderBy, doc, updateDoc, deleteDoc } from 'firebase/firestore'
import { onAuthStateChanged } from 'firebase/auth'
import { db, auth } from '../../firebase'

import { FaPython, FaJava, FaJs, FaReact, FaUnity } from 'react-icons/fa'

import React, { useState, useEffect } from 'react';

function Projects() {
    const [projects, setProjects] = useState([]);
    const [user, setUser] = useState(null)
    const [editingId, setEditingId] = useState(null)
    const [draft, setDraft] = useState({})
    const [message, setMessage] = useState('')

    useEffect(() => {
        const q = query(collection(db, 'projects'), orderBy('order', 'desc'))
        getDocs(q)
            .then(snap => setProjects(snap.docs.map(d => ({ id: d.id, ...d.data() }))))
            .catch(err => console.log(err))
    }, [])

    useEffect(() => {
        return onAuthStateChanged(auth, u => setUser(u))
    }, [])

    function whichStyle(type) {
        const styleMap = {
            javascript: { color: "#F9C74F" },
            python: { color: "#00FF00" },
            java: { color: "#FF6347" },
            react: { color: "#00BFFF" },
            unity: { color: "#c300ff" },
        };
        return styleMap[type] || {};
    }

    function capitalizeTitle(title) {
        return title.replace(/(?:^|\s)\w/g, firstLetter => firstLetter.toUpperCase());
    }

    function whichIcon(type) {
        const iconMap = {
            python: <FaPython />,
            javascript: <FaJs />,
            java: <FaJava />,
            react: <FaReact />,
            unity: <FaUnity />,
        };
        return iconMap[type] || null;
    }

    function importAll(r) {
        let images = {};
        r.keys().forEach((item) => {
            images[item.replace('./', '')] = r(item);
        });
        return images;
    }

    const images = importAll(require.context('../../img/projects', false, /\.(png|jpe?g|svg)$/));

    function whichImg(name) {
        return images[`${name.toLowerCase()}.png`] || null;
    }

    function startEdit(p) {
        setMessage('')
        setDraft({
            name: p.name,
            description: p.description,
            type: p.type,
            code: p.code,
            live: p.live || ''
        })
        setEditingId(p.id)
    }

    function handleDraftChange(event) {
        setDraft({ ...draft, [event.target.name]: event.target.value })
    }

    function handleSave(id) {
        const data = {
            name: draft.name.trim(),
            description: draft.description,
            type: draft.type,
            code: draft.code.trim(),
            live: draft.live.trim()
        }
        updateDoc(doc(db, 'projects', id), data)
            .then(() => {
                setProjects(projects.map(p => (p.id === id ? { ...p, ...data } : p)))
                setEditingId(null)
            })
            .catch(() => setMessage('Something went wrong'))
    }

    function handleDelete(id) {
        if (!window.confirm('Delete this project?')) return
        deleteDoc(doc(db, 'projects', id))
            .then(() => setProjects(projects.filter(p => p.id !== id)))
            .catch(() => setMessage('Something went wrong'))
    }

    return (
        <section className={styles.sectionTL}>
            <h1>Projects</h1>

            <div className={styles.div_projects}>
                {
                    projects.map(p => (
                        <div className={styles.project} key={p.id}>
                            {editingId === p.id ? (
                                <div className={styles.edit_form}>
                                    <input name="name" value={draft.name} onChange={handleDraftChange} />
                                    <textarea name="description" rows="4" value={draft.description} onChange={handleDraftChange} />
                                    <select name="type" value={draft.type} onChange={handleDraftChange}>
                                        <option value="javascript">javascript</option>
                                        <option value="react">react</option>
                                        <option value="python">python</option>
                                        <option value="java">java</option>
                                        <option value="unity">unity</option>
                                    </select>
                                    <input name="code" value={draft.code} onChange={handleDraftChange} />
                                    <input name="live" placeholder="Live link (optional)" value={draft.live} onChange={handleDraftChange} />
                                    <button className={styles.action_btn} onClick={() => handleSave(p.id)}>Save</button>
                                    <button className={styles.action_btn} onClick={() => setEditingId(null)}>Cancel</button>
                                    <div className={styles.error}>{message}</div>
                                </div>
                            ) : (
                                <>
                                    <h3>
                                        {capitalizeTitle(p.name)}
                                        <span className={styles.iconspan} style={whichStyle(p.type)}>{whichIcon(p.type)}</span>
                                    </h3>
                                    <p>{p.description}</p>

                                    {whichImg(p.name) && <img src={whichImg(p.name)} alt={p.name} />}

                                    <div className={styles.divbtn}>
                                        <a href={p.code} target="_blank" rel="noopener noreferrer">Code</a>
                                        {p.live && (
                                            <a href={p.live} target="_blank" rel="noopener noreferrer">Check it</a>
                                        )}
                                    </div>

                                    {user && (
                                        <div className={styles.admin_btns}>
                                            <button className={styles.action_btn} onClick={() => startEdit(p)}>Edit</button>
                                            <button className={`${styles.action_btn} ${styles.delete_btn}`} onClick={() => handleDelete(p.id)}>Delete</button>
                                        </div>
                                    )}
                                </>
                            )}
                        </div>
                    ))
                }
            </div>
        </section>
    )
}

export default Projects