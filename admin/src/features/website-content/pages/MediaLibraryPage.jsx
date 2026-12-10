import React from 'react';
import {Link} from 'react-router-dom';
import {MediaLibrary} from '../MediaLibrary';
import './website-content.css';
export default function MediaLibraryPage(){return <div className="settings-page website-cms"><div className="page-head"><div><p className="eyebrow">ADMINISTRATION</p><h1>Media Library</h1><p>Upload multiple files, preview and reuse public website images and videos.</p></div><Link className="secondary" to="/website-content">Website Management</Link></div><section className="panel cms-panel"><MediaLibrary/></section></div>}
