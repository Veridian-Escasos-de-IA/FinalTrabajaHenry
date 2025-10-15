import React, { useEffect, useState } from 'react';
import { fetchAnnouncements, markAnnouncementAsViewed, fetchViewedAnnouncements } from '../services/SupabaseService';
import { useAuth } from '../hooks/useAuth';

const AnnouncementsBoard = () => {
  const { user } = useAuth();
  const [announcements, setAnnouncements] = useState([]);
  const [viewedIds, setViewedIds] = useState([]);

  useEffect(() => {
    const getAnnouncements = async () => {
      try {
        const data = await fetchAnnouncements();
        setAnnouncements(data);
        // Cargar avisos vistos por el usuario
        if (user?.id_usuario) {
          const vistos = await fetchViewedAnnouncements(user.id_usuario);
          // vistos es un array de objetos con id_aviso, extraer los ids
          const ids = Array.isArray(vistos) ? vistos.map((v) => v.id_aviso) : [];
          setViewedIds(ids);
        }
      } catch (error) {
        console.error('Error fetching announcements:', error);
      }
    };

    getAnnouncements();
  }, [user?.id_usuario]);

  // Maneja el click en un aviso para marcarlo como visto
  const handleView = async (id_aviso) => {
    if (!user?.id_usuario) return;
    try {
      // Evitar duplicados en local
      if (!viewedIds.includes(id_aviso)) {
        await markAnnouncementAsViewed(id_aviso, user.id_usuario);
        setViewedIds((prev) => [...prev, id_aviso]);
      }
    } catch (e) {
      console.error('Error al marcar anuncio como visto:', e);
    }
  };

  return (
    <div className="p-4 bg-white shadow rounded">
      <h2 className="text-xl font-bold mb-4">Muro de Anuncios</h2>
      {announcements.length > 0 ? (
        <ul>
          {announcements.map((announcement) => {
            const isRead = viewedIds.includes(announcement.id_aviso);
            return (
              <li
                key={announcement.id_aviso}
                className={`mb-2 border-b pb-2 cursor-pointer ${isRead ? 'opacity-60' : ''}`}
                onClick={() => handleView(announcement.id_aviso)}
              >
                <h3 className="font-semibold flex items-center">
                  {announcement.titulo}
                  {!isRead && (
                    <span className="ml-2 inline-block w-2 h-2 bg-blue-500 rounded-full" title="Nuevo"></span>
                  )}
                </h3>
                <p>{announcement.contenido}</p>
                <small className="text-gray-500">
                  {new Date(announcement.fecha).toLocaleString()}
                </small>
              </li>
            );
          })}
        </ul>
      ) : (
        <p>No hay anuncios disponibles.</p>
      )}
    </div>
  );
};

export default AnnouncementsBoard;