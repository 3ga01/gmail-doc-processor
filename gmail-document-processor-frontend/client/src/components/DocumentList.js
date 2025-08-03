import React, { useEffect, useState } from 'react';
import { fetchDocuments, getDownloadUrl, getPreviewUrl } from '../services/documentService';
import { onNewDocument, offNewDocument } from '../services/socketService';
import { FaEye, FaDownload, FaThLarge, FaList, FaSortAmountDownAlt, FaSortAmountUpAlt } from 'react-icons/fa';
import './DocumentList.css';

const DocumentList = () => {
    const [documents, setDocuments] = useState([]);
    const [previewDoc, setPreviewDoc] = useState(null);
    const [searchQuery, setSearchQuery] = useState('');
    const [sortOrder, setSortOrder] = useState('desc');
    const [viewMode, setViewMode] = useState('grid');
    const [isMobile, setIsMobile] = useState(window.innerWidth <= 600);

    useEffect(() => {
        const handleResize = () => {
            setIsMobile(window.innerWidth <= 600);
        };

        window.addEventListener('resize', handleResize);
        return () => window.removeEventListener('resize', handleResize);
    }, []);

    useEffect(() => {
        const loadDocuments = async () => {
            const docs = await fetchDocuments();
            setDocuments(docs);
        };

        loadDocuments();

        onNewDocument((newDoc) => {
            setDocuments(prevDocs => [newDoc, ...prevDocs]);
        });

        return () => {
            offNewDocument();
        };
    }, []);

    useEffect(() => {
        if (isMobile) {
            setViewMode('grid');
        }
    }, [isMobile]);

    const filteredDocuments = documents
        .filter(doc =>
            doc.companyId.toLowerCase().includes(searchQuery.toLowerCase()) ||
            doc.filename.toLowerCase().includes(searchQuery.toLowerCase())
        )
        .sort((a, b) => {
            const dateA = new Date(a.receivedAt);
            const dateB = new Date(b.receivedAt);
            return sortOrder === 'asc' ? dateA - dateB : dateB - dateA;
        });

    return (
        <div className="container">
            <h2 className="title">Company Documents</h2>

            <div className="search-sort-container">
                <input
                    type="text"
                    placeholder="Search by Company or Filename..."
                    value={searchQuery}
                    onChange={e => setSearchQuery(e.target.value)}
                    className="search-input"
                />
                <div className="icon-buttons">
                    <button
                        onClick={() => setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc')}
                        className="sort-icon"
                        aria-label="Toggle Sort Order"
                    >
                        {sortOrder === 'asc' ? <FaSortAmountDownAlt /> : <FaSortAmountUpAlt />}
                    </button>

                    {!isMobile && (
                        <button
                            onClick={() => setViewMode(viewMode === 'grid' ? 'table' : 'grid')}
                            className="view-toggle"
                            aria-label="Toggle View Mode"
                        >
                            {viewMode === 'grid' ? <FaList /> : <FaThLarge />}
                        </button>
                    )}
                </div>
            </div>

            {filteredDocuments.length === 0 ? (
                <p>No documents found.</p>
            ) : (
                <div className="document-grid">
                    {filteredDocuments.map(doc => (
                        <div key={doc.id} className="document-card">
                            <h3>{doc.companyId}</h3>
                            <p className="filename">{doc.filename}</p>
                            <p className="timestamp">{new Date(doc.receivedAt).toLocaleString()}</p>
                            <div className="button-group">
                                <button onClick={() => setPreviewDoc(doc.id)}><FaEye /></button>
                                <a href={getDownloadUrl(doc.id)} download>
                                    <button><FaDownload /></button>
                                </a>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {previewDoc && (
                <div className="modal-overlay" onClick={() => setPreviewDoc(null)}>
                    <div className="modal-content" onClick={e => e.stopPropagation()}>
                        <h3>Document Preview</h3>
                        <iframe
                            src={getPreviewUrl(previewDoc)}
                            title="Document Preview"
                        ></iframe>
                        <button className="close-preview" onClick={() => setPreviewDoc(null)}>Close</button>
                    </div>
                </div>
            )}
        </div>
    );
};

export default DocumentList;
