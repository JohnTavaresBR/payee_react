
import React, { useState } from 'react';
import type { Transaction, Client } from '../types';
import { format, isPast, isToday } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { CheckCircle2, Edit, Trash2, Info, User, FileDown, RotateCcw, MoreVertical } from 'lucide-react';

interface TransactionListProps {
  transactions: Transaction[];
  clients: Client[];
  isHistory?: boolean;
  onMarkAsPaid?: (id: string) => void;
  onEdit?: (transaction: Transaction) => void;
  onDelete?: (id: string) => void;
  onRevertToPending?: (id: string) => void;
  onGenerateReceipt?: (transaction: Transaction) => void;
}

const TransactionList: React.FC<TransactionListProps> = ({
  transactions,
  clients,
  isHistory = false,
  onMarkAsPaid,
  onEdit,
  onDelete,
  onRevertToPending,
  onGenerateReceipt,
}) => {
  const [openMenuId, setOpenMenuId] = useState<string | null>(null);
  const formatDate = (dateString: string) => {
    return format(new Date(`${dateString}T00:00:00`), "dd/MM/yyyy", { locale: ptBR });
  };
  
  const getClientName = (clientId?: string) => {
    if (!clientId) return null;
    return clients.find(c => c.id === clientId)?.name || 'Cliente não encontrado';
  }

  const DateBadge: React.FC<{dueDate: string}> = ({dueDate}) => {
    const date = new Date(`${dueDate}T00:00:00`);
    if (isPast(date) && !isToday(date)) {
        return <span className="px-2 py-1 text-xs font-medium text-red-800 bg-red-100 rounded-full ">Vencido</span>
    }
    if (isToday(date)) {
        return <span className="px-2 py-1 text-xs font-medium text-yellow-800 bg-yellow-100 rounded-full ">Vence Hoje</span>
    }
    return <span className="px-2 py-1 text-xs font-medium text-white bg-gradient-to-r from-purple-600 to-blue-600 rounded-full">{formatDate(dueDate)}</span>
  }

  return (
    <>
      {transactions.length > 0 ? (
        <div className="space-y-4">
          {transactions.map(t => {
            const clientName = getClientName(t.clientId);
            return (
              <div key={t.id} className="bg-gradient-to-r from-white to-gray-50 p-6 rounded-xl shadow-md border border-gray-200 hover:shadow-lg transition-shadow duration-300">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="mb-2">
                      <h3 className="text-lg font-semibold text-gray-900">{t.description}</h3>
                    </div>
                    {clientName && (
                      <div className="flex items-center text-sm text-gray-600 mb-2">
                        <User size={14} className="mr-1.5" />
                        {clientName}
                      </div>
                    )}
                    <div className="flex items-center gap-4 text-sm text-gray-600">
                      <span className={`px-2 py-1 text-xs font-semibold text-white rounded-full ${t.type === 'RECEIVABLE' ? 'bg-green-500' : 'bg-red-500'}`}>
                        {t.amount.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
                      </span>
                      {isHistory ? (
                        <span className="px-2 py-1 text-xs font-medium text-white bg-gradient-to-r from-purple-600 to-blue-600 rounded-full">{formatDate(t.paymentDate!)}</span>
                      ) : (
                        <DateBadge dueDate={t.dueDate} />
                      )}
                    </div>
                  </div>
                  <div className="relative ml-4">
                    <button
                      onClick={() => setOpenMenuId(openMenuId === t.id ? null : t.id)}
                      className="p-2 text-gray-500 hover:bg-gray-100 rounded-full transition-colors"
                      title="Mais ações"
                    >
                      <MoreVertical size={18} />
                    </button>
                    {openMenuId === t.id && (
                      <div className="absolute right-0 mt-2 w-48 bg-white rounded-lg shadow-lg border border-gray-200 z-10">
                        <div className="py-1">
                          {isHistory ? (
                            <>
                              <button
                                onClick={() => {
                                  onGenerateReceipt?.(t);
                                  setOpenMenuId(null);
                                }}
                                className="flex items-center w-full px-4 py-2 text-sm text-indigo-600 hover:bg-indigo-50 transition-colors"
                              >
                                <FileDown size={16} className="mr-2" />
                                Gerar Comprovante
                              </button>
                              <button
                                onClick={() => {
                                  onRevertToPending?.(t.id);
                                  setOpenMenuId(null);
                                }}
                                className="flex items-center w-full px-4 py-2 text-sm text-yellow-600 hover:bg-yellow-50 transition-colors"
                              >
                                <RotateCcw size={16} className="mr-2" />
                                Reverter para Pendente
                              </button>
                            </>
                          ) : (
                            <>
                              <button
                                onClick={() => {
                                  onMarkAsPaid?.(t.id);
                                  setOpenMenuId(null);
                                }}
                                className="flex items-center w-full px-4 py-2 text-sm text-green-600 hover:bg-green-50 transition-colors"
                              >
                                <CheckCircle2 size={16} className="mr-2" />
                                Marcar como Pago
                              </button>
                              <button
                                onClick={() => {
                                  onEdit?.(t);
                                  setOpenMenuId(null);
                                }}
                                className="flex items-center w-full px-4 py-2 text-sm text-blue-600 hover:bg-blue-50 transition-colors"
                              >
                                <Edit size={16} className="mr-2" />
                                Editar
                              </button>
                              <button
                                onClick={() => {
                                  onDelete?.(t.id);
                                  setOpenMenuId(null);
                                }}
                                className="flex items-center w-full px-4 py-2 text-sm text-red-600 hover:bg-red-50 transition-colors"
                              >
                                <Trash2 size={16} className="mr-2" />
                                Excluir
                              </button>
                            </>
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="text-center py-12 text-gray-500">
          <Info size={40} className="mx-auto mb-4" />
          <p>Nenhuma transação encontrada.</p>
        </div>
      )}
    </>
  );
};

export default TransactionList;
