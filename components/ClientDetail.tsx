
import React, { useState } from 'react';
import type { Client, Transaction } from '../types';
import { ArrowLeft, Mail, Phone, Info, CheckCircle2, Edit, Trash2, FileDown, RotateCcw, MoreVertical } from 'lucide-react';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { TransactionStatus } from '../types';

interface ClientDetailProps {
  client: Client;
  transactions: Transaction[];
  onBack: () => void;
  onEditTransaction: (transaction: Transaction) => void;
  onDeleteTransaction: (id: string) => void;
  onMarkTransactionAsPaid: (id: string) => void;
  onRevertTransactionToPending: (id: string) => void;
  onGenerateReceipt: (transaction: Transaction) => void;
}

const ClientDetail: React.FC<ClientDetailProps> = ({
  client,
  transactions,
  onBack,
  onEditTransaction,
  onDeleteTransaction,
  onMarkTransactionAsPaid,
  onRevertTransactionToPending,
  onGenerateReceipt
}) => {
  const [openMenuId, setOpenMenuId] = useState<string | null>(null);
  const formatDate = (dateString: string) => {
    return format(new Date(`${dateString}T00:00:00`), "dd/MM/yyyy", { locale: ptBR });
  };

  const totalPending = transactions
    .filter(t => t.status === TransactionStatus.Pending)
    .reduce((sum, t) => sum + t.amount, 0);

  const totalPaid = transactions
    .filter(t => t.status === TransactionStatus.Paid)
    .reduce((sum, t) => sum + t.amount, 0);

  return (
    <div className="bg-white ">
      <div className="flex items-start justify-between mb-6">
        <div>
          <button onClick={onBack} className="flex items-center text-sm text-primary ">
            <ArrowLeft size={16} className="mr-1" />
            Voltar para Clientes
          </button>
          <div className="flex items-center mt-2 space-x-4 text-sm text-gray-500 ">
            {client.email && (
              <span className="flex items-center">
                <Mail size={14} className="mr-1.5" /> {client.email}
              </span>
            )}
            {client.phone && (
              <span className="flex items-center">
                <Phone size={14} className="mr-1.5" /> {client.phone}
              </span>
            )}
            {client.neighborhood && (
              <span className="flex items-center">
                <Mail size={14} className="mr-1.5" /> Bairro: {client.neighborhood}
              </span>
            )}
            {client.number && (
              <span className="flex items-center">
                <Mail size={14} className="mr-1.5" /> Número: {client.number}
              </span>
            )}
          </div>
        </div>
      </div>
      
      <div className="grid grid-cols-2 gap-6 mb-6">
        <div className="bg-gradient-to-r from-red-50 to-red-100 p-6 rounded-xl shadow-md border border-red-200">
          <div className="text-center">
            <h3 className="text-lg font-semibold text-red-900 mb-2">Em Aberto</h3>
            <div className="text-3xl font-bold text-red-600">
              {totalPending.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
            </div>
          </div>
        </div>
        <div className="bg-gradient-to-r from-green-50 to-green-100 p-6 rounded-xl shadow-md border border-green-200">
          <div className="text-center">
            <h3 className="text-lg font-semibold text-green-900 mb-2">Total Pago</h3>
            <div className="text-3xl font-bold text-green-600">
              {totalPaid.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
            </div>
          </div>
        </div>
      </div>

      <h3 className="text-xl font-semibold mb-4 text-gray-800 ">Histórico de Transações</h3>

      {transactions.length > 0 ? (
        <div className="space-y-4">
          {transactions.map(t => (
            <div key={t.id} className="bg-gradient-to-r from-white to-gray-50 p-6 rounded-xl shadow-md border border-gray-200 hover:shadow-lg transition-shadow duration-300">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-2">
                    <h3 className="text-lg font-semibold text-gray-900">{t.description}</h3>
                    {t.type === 'RECEIVABLE' && <span className="text-xs font-medium text-green-800 bg-green-100 rounded-full px-2 py-0.5">Receita</span>}
                    {t.type === 'PAYABLE' && <span className="text-xs font-medium text-red-800 bg-red-100 rounded-full px-2 py-0.5">Despesa</span>}
                  </div>
                  <div className="flex items-center gap-4 text-sm text-gray-600">
                    <span className={`px-2 py-1 text-xs font-semibold text-white rounded-full ${t.type === 'RECEIVABLE' ? 'bg-green-500' : 'bg-red-500'}`}>
                      {t.amount.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
                    </span>
                    <span className="px-2 py-1 text-xs font-medium text-white bg-gradient-to-r from-purple-600 to-blue-600 rounded-full">
                      {t.status === TransactionStatus.Paid ? formatDate(t.paymentDate!) : formatDate(t.dueDate)}
                    </span>
                    {t.status === TransactionStatus.Paid ?
                      <span className="px-2 py-1 text-xs font-medium text-green-800 bg-green-100 rounded-full">Pago</span> :
                      <span className="px-2 py-1 text-xs font-medium text-yellow-800 bg-yellow-100 rounded-full">Pendente</span>
                    }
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
                        {t.status === TransactionStatus.Pending ? (
                          <>
                            <button
                              onClick={() => {
                                onMarkTransactionAsPaid(t.id);
                                setOpenMenuId(null);
                              }}
                              className="flex items-center w-full px-4 py-2 text-sm text-green-600 hover:bg-green-50 transition-colors"
                            >
                              <CheckCircle2 size={16} className="mr-2" />
                              Marcar como Pago
                            </button>
                            <button
                              onClick={() => {
                                onEditTransaction(t);
                                setOpenMenuId(null);
                              }}
                              className="flex items-center w-full px-4 py-2 text-sm text-blue-600 hover:bg-blue-50 transition-colors"
                            >
                              <Edit size={16} className="mr-2" />
                              Editar
                            </button>
                            <button
                              onClick={() => {
                                onDeleteTransaction(t.id);
                                setOpenMenuId(null);
                              }}
                              className="flex items-center w-full px-4 py-2 text-sm text-red-600 hover:bg-red-50 transition-colors"
                            >
                              <Trash2 size={16} className="mr-2" />
                              Excluir
                            </button>
                          </>
                        ) : (
                          <>
                            <button
                              onClick={() => {
                                onGenerateReceipt(t);
                                setOpenMenuId(null);
                              }}
                              className="flex items-center w-full px-4 py-2 text-sm text-indigo-600 hover:bg-indigo-50 transition-colors"
                            >
                              <FileDown size={16} className="mr-2" />
                              Gerar Comprovante
                            </button>
                            <button
                              onClick={() => {
                                onRevertTransactionToPending(t.id);
                                setOpenMenuId(null);
                              }}
                              className="flex items-center w-full px-4 py-2 text-sm text-yellow-600 hover:bg-yellow-50 transition-colors"
                            >
                              <RotateCcw size={16} className="mr-2" />
                              Reverter para Pendente
                            </button>
                          </>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="text-center py-12 text-gray-500 ">
          <Info size={40} className="mx-auto mb-4" />
          <p>Nenhuma transação encontrada para este cliente.</p>
        </div>
      )}
    </div>
  );
};

export default ClientDetail;
