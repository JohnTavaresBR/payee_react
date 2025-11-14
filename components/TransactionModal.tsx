
import React, { useState, useEffect } from 'react';
import { Transaction, TransactionType, Client } from '../types';

interface TransactionModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (data: Omit<Transaction, 'id' | 'status'> & { installments: number }) => void;
  transaction: Transaction | null;
  clients: Client[];
  defaultType?: TransactionType;
}

const TransactionModal: React.FC<TransactionModalProps> = ({ isOpen, onClose, onSave, transaction, clients, defaultType }) => {
  const [description, setDescription] = useState('');
  const [amount, setAmount] = useState('');
  const [dueDate, setDueDate] = useState('');
  const [type, setType] = useState<TransactionType>(TransactionType.Payable);
  const [installments, setInstallments] = useState('1');
  const [clientId, setClientId] = useState<string | undefined>(undefined);

  useEffect(() => {
    if (transaction) {
      setDescription(transaction.description);
      setAmount(String(transaction.amount));
      setDueDate(transaction.dueDate);
      setType(transaction.type);
      setInstallments(String(transaction.totalInstallments || 1));
      setClientId(transaction.clientId);
    } else {
      // Reset form for new transaction
      setDescription('');
      setAmount('');
      setDueDate(new Date().toISOString().split('T')[0]);
      setType(defaultType || TransactionType.Payable);
      setInstallments('1');
      setClientId(undefined);
    }
  }, [transaction, isOpen, defaultType]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!description || !amount || !dueDate) {
        alert("Por favor, preencha todos os campos.");
        return;
    }
    onSave({
      description,
      amount: parseFloat(amount),
      dueDate,
      type,
      installments: parseInt(installments, 10) || 1,
      clientId: clientId,
    });
  };

  if (!isOpen) return null;

  const numericAmount = parseFloat(amount) || 0;
  const maxInstallments = 12;
  const isNewTransactionWithType = !transaction && !!defaultType;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 z-40 flex justify-center items-center" onClick={onClose}>
      <div className="bg-white  rounded-lg shadow-xl w-full max-w-md m-4 p-6" onClick={(e) => e.stopPropagation()}>
        <h2 className="text-xl font-bold mb-4">{transaction ? 'Editar Transação' : 'Nova Transação'}</h2>
        <form onSubmit={handleSubmit}>
          <div className="space-y-4">
            <div>
              <label htmlFor="description" className="block text-sm font-medium text-gray-700 ">Descrição</label>
              <input type="text" id="description" value={description} onChange={(e) => setDescription(e.target.value)} required className="mt-1 block w-full px-3 py-2 bg-white  border border-gray-300  rounded-md shadow-sm focus:outline-none focus:ring-primary focus:border-primary sm:text-sm" />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label htmlFor="amount" className="block text-sm font-medium text-gray-700 ">Valor (R$)</label>
                <input type="number" id="amount" value={amount} onChange={(e) => setAmount(e.target.value)} required min="0.01" step="0.01" className="mt-1 block w-full px-3 py-2 bg-white  border border-gray-300  rounded-md shadow-sm focus:outline-none focus:ring-primary focus:border-primary sm:text-sm" />
              </div>
               <div>
                <label htmlFor="installments" className="block text-sm font-medium text-gray-700 ">Parcelas</label>
                <select 
                  id="installments" 
                  value={installments} 
                  onChange={(e) => setInstallments(e.target.value)} 
                  required 
                  disabled={!!transaction} 
                  className="mt-1 block w-full px-3 py-2 bg-white  border border-gray-300  rounded-md shadow-sm focus:outline-none focus:ring-primary focus:border-primary sm:text-sm disabled:bg-gray-200  disabled:cursor-not-allowed"
                >
                  {Array.from({ length: maxInstallments }, (_, i) => i + 1).map((num) => {
                    let optionText;
                    if (numericAmount > 0) {
                      const installmentValue = (numericAmount / num).toLocaleString('pt-BR', {
                        style: 'currency',
                        currency: 'BRL',
                      });
                      optionText = num === 1 ? `À vista (${installmentValue})` : `${num}x de ${installmentValue}`;
                    } else {
                      optionText = num === 1 ? 'À vista' : `${num}x`;
                    }
                    return (
                      <option key={num} value={num}>
                        {optionText}
                      </option>
                    );
                  })}
                </select>
              </div>
            </div>
            <div>
              <label htmlFor="client" className="block text-sm font-medium text-gray-700 ">Cliente (Opcional)</label>
              <select id="client" value={clientId || ''} onChange={(e) => setClientId(e.target.value || undefined)} className="mt-1 block w-full px-3 py-2 bg-white  border border-gray-300  rounded-md shadow-sm focus:outline-none focus:ring-primary focus:border-primary sm:text-sm">
                <option value="">Nenhum</option>
                {clients.map(client => (
                  <option key={client.id} value={client.id}>{client.name}</option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="dueDate" className="block text-sm font-medium text-gray-700 ">Data de Vencimento</label>
              <input type="date" id="dueDate" value={dueDate} onChange={(e) => setDueDate(e.target.value)} required className="mt-1 block w-full px-3 py-2 bg-white  border border-gray-300  rounded-md shadow-sm focus:outline-none focus:ring-primary focus:border-primary sm:text-sm" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 ">Tipo</label>
              <div className="mt-2 flex space-x-4">
                 <label className={`flex items-center ${isNewTransactionWithType && type !== TransactionType.Payable ? 'opacity-50 cursor-not-allowed' : ''}`}>
                    <input type="radio" name="type" value={TransactionType.Payable} checked={type === TransactionType.Payable} onChange={() => setType(TransactionType.Payable)} disabled={isNewTransactionWithType} className="form-radio h-4 w-4 text-primary focus:ring-primary border-gray-300  " />
                    <span className="ml-2 text-sm text-gray-700 ">A Pagar</span>
                </label>
                <label className={`flex items-center ${isNewTransactionWithType && type !== TransactionType.Receivable ? 'opacity-50 cursor-not-allowed' : ''}`}>
                    <input type="radio" name="type" value={TransactionType.Receivable} checked={type === TransactionType.Receivable} onChange={() => setType(TransactionType.Receivable)} disabled={isNewTransactionWithType} className="form-radio h-4 w-4 text-secondary focus:ring-secondary border-gray-300  " />
                    <span className="ml-2 text-sm text-gray-700 ">A Receber</span>
                </label>
              </div>
            </div>
          </div>
          <div className="mt-6 flex justify-end space-x-3">
            <button type="button" onClick={onClose} className="px-4 py-2 text-sm font-medium text-gray-700  bg-gray-200  rounded-md hover:bg-gray-300 ">
              Cancelar
            </button>
            <button type="submit" className="px-4 py-2 text-sm font-medium text-white bg-primary rounded-md hover:bg-purple-600">
              Salvar
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default TransactionModal;