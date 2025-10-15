import React, { useState, useEffect } from 'react';
import { fetchMessages, sendMessage } from '../services/SupabaseService';
import { useAuth } from '../hooks/useAuth';

const RoleBasedChat = () => {
  const { user } = useAuth();
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [recipientId, setRecipientId] = useState('');
  const [recipientRole, setRecipientRole] = useState('');

  useEffect(() => {
    const getMessages = async () => {
      try {
        const data = await fetchMessages();
        setMessages(data);
      } catch (error) {
        console.error('Error fetching messages:', error);
      }
    };

    getMessages();
  }, []);

  const handleSendMessage = async (e) => {
    e.preventDefault();
    try {
      const message = {
        contenido: newMessage,
        remitente_id: user?.id_usuario,
        destinatario_id: recipientId,
        rol_remitente: user?.rol,
        rol_destinatario: recipientRole,
        fecha: new Date().toISOString(),
      };
      await sendMessage(message);
      setNewMessage('');
      const updatedMessages = await fetchMessages();
      setMessages(updatedMessages);
    } catch (error) {
      console.error('Error sending message:', error);
    }
  };

  return (
    <div className="p-4 bg-white shadow rounded">
      <h2 className="text-xl font-bold mb-4">Chat</h2>
      <form onSubmit={handleSendMessage} className="mb-4">
        <input
          type="text"
          className="w-full p-2 border rounded mb-2"
          placeholder="ID del destinatario"
          value={recipientId}
          onChange={(e) => setRecipientId(e.target.value)}
        />
        <select
          className="w-full p-2 border rounded mb-2"
          value={recipientRole}
          onChange={(e) => setRecipientRole(e.target.value)}
        >
          <option value="">Selecciona el rol del destinatario</option>
          <option value="admin">Admin</option>
          <option value="empleado">Empleado</option>
          <option value="residente">Residente</option>
        </select>
        <textarea
          className="w-full p-2 border rounded mb-2"
          placeholder="Escribe tu mensaje aquí..."
          value={newMessage}
          onChange={(e) => setNewMessage(e.target.value)}
        ></textarea>
        <button
          type="submit"
          className="bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600"
        >
          Enviar Mensaje
        </button>
      </form>
      <h3 className="text-lg font-semibold mb-2">Mensajes</h3>
      {messages.length > 0 ? (
        <ul>
          {messages.map((message) => (
            <li key={message.id_mensaje} className="mb-2 border-b pb-2">
              <p>{message.contenido}</p>
              <small className="text-gray-500">
                De: {message.rol_remitente} ({message.remitente_id}) a {message.rol_destinatario} ({message.destinatario_id}) - {new Date(message.fecha).toLocaleString()}
              </small>
            </li>
          ))}
        </ul>
      ) : (
        <p>No hay mensajes disponibles.</p>
      )}
    </div>
  );
};

export default RoleBasedChat;