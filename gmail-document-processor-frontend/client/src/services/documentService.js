import axios from 'axios';

const API_BASE_URL = process.env.REACT_APP_API_BASE_URL;

export const fetchDocuments = async () => {
    try {
        const res = await axios.get(`${API_BASE_URL}/documents`);
        return res.data;
    } catch (error) {
        console.error('Error fetching documents:', error);
        throw error;
    }
};

export const getDownloadUrl = (docId) => {
    return `${API_BASE_URL}/documents/${docId}/download`;
};

export const getPreviewUrl = (docId) => {
    return `${API_BASE_URL}/documents/${docId}/preview`;
};
