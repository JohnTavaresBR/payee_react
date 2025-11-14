
import React, { useState } from 'react';
import type { Client } from '../types';
import { Edit, Trash2, Info, MoreVertical } from 'lucide-react';

interface ClientListProps {
  clients: Client[];
  onEditClient: (client: Client) => void;
  onDeleteClient: (id: string) => void;
  onViewClient: (client: Client) => void;
}

const ClientList: React.FC<ClientListProps> = ({ clients, onEditClient, onDeleteClient, onViewClient }) => {
  const [openMenuId, setOpenMenuId] = useState<string | null>(null);

  return (
    <>
      {clients.length > 0 ? (
        <div className="space-y-4">
          {clients.map(client => (
            <div key={client.id} className="bg-gradient-to-r from-white to-gray-50 p-6 rounded-xl shadow-md border border-gray-200 hover:shadow-lg transition-shadow duration-300">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="mb-2">
                    <button onClick={() => onViewClient(client)} className="px-3 py-1 text-sm font-semibold text-white bg-gradient-to-r from-purple-600 to-blue-600 rounded-full hover:opacity-90 transition-opacity">
                      {client.name}
                    </button>
                  </div>
                  <div className="space-y-1 text-sm text-gray-600">
                    <div className="flex items-center gap-2">
                      <span className="font-medium">Email:</span>
                      <span>{client.email || '-'}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="font-medium">Telefone:</span>
                      <span>{client.phone || '-'}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="font-medium">Bairro:</span>
                      <span>{client.neighborhood || '-'}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="font-medium">Número:</span>
                      <span>{client.number || '-'}</span>
                    </div>
                  </div>
                </div>
                <div className="relative ml-4">
                  <button
                    onClick={() => setOpenMenuId(openMenuId === client.id ? null : client.id)}
                    className="p-2 text-gray-500 hover:bg-gray-100 rounded-full transition-colors"
                    title="Mais ações"
                  >
                    <MoreVertical size={18} />
                  </button>
                  {openMenuId === client.id && (
                    <div className="absolute right-0 mt-2 w-48 bg-white rounded-lg shadow-lg border border-gray-200 z-10">
                      <div className="py-1">
                        <button
                          onClick={() => {
                            onViewClient(client);
                            setOpenMenuId(null);
                          }}
                          className="flex items-center w-full px-4 py-2 text-sm text-blue-600 hover:bg-blue-50 transition-colors"
                        >
                          <Info size={16} className="mr-2" />
                          Ver Detalhes
                        </button>
                        <button
                          onClick={() => {
                            onEditClient(client);
                            setOpenMenuId(null);
                          }}
                          className="flex items-center w-full px-4 py-2 text-sm text-blue-600 hover:bg-blue-50 transition-colors"
                        >
                          <Edit size={16} className="mr-2" />
                          Editar
                        </button>
                        <button
                          onClick={() => {
                            onDeleteClient(client.id);
                            setOpenMenuId(null);
                          }}
                          className="flex items-center w-full px-4 py-2 text-sm text-red-600 hover:bg-red-50 transition-colors"
                        >
                          <Trash2 size={16} className="mr-2" />
                          Excluir
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="text-center py-12 text-gray-500">
          <Info size={40} className="mx-auto mb-4" />
          <p>Nenhum cliente encontrado.</p>
        </div>
      )}
    </>
  );
};

export default ClientList;
