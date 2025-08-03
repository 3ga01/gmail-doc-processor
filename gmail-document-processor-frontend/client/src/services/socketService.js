import { io } from 'socket.io-client';

const SOCKET_URL = process.env.REACT_APP_SOCKET_URL;

const socket = io(SOCKET_URL);

export const onNewDocument = (callback) => {
    socket.on('new-document', callback);
};

export const offNewDocument = () => {
    socket.off('new-document');
};

export default socket;
