
import { useState, useEffect, useMemo, useCallback } from 'react';
import { Transaction, TransactionStatus, TransactionType } from '../types';
import { addMonths } from 'date-fns';

const STORAGE_KEY = 'financial_transactions';

const getInitialState = (): Transaction[] => {
  try {
    const item = window.localStorage.getItem(STORAGE_KEY);
    return item ? JSON.parse(item) : [];
  } catch (error) {
    console.error('Error reading from localStorage', error);
    return [];
  }
};

export const useTransactions = () => {
  const [transactions, setTransactions] = useState<Transaction[]>(getInitialState);
  const [isDataLoaded, setIsDataLoaded] = useState(false);

  useEffect(() => {
    // Add some default data if storage is empty, for demo purposes
    if (localStorage.getItem(STORAGE_KEY) === null) {
      const demoData: Transaction[] = [
        { id: '1', description: 'Salário Mensal', amount: 5000, dueDate: new Date(new Date().getFullYear(), new Date().getMonth(), 5).toISOString().split('T')[0], type: TransactionType.Receivable, status: TransactionStatus.Paid, paymentDate: new Date(new Date().getFullYear(), new Date().getMonth(), 5).toISOString().split('T')[0] },
        { id: '2', description: 'Aluguel', amount: 1500, dueDate: new Date(new Date().getFullYear(), new Date().getMonth(), 10).toISOString().split('T')[0], type: TransactionType.Payable, status: TransactionStatus.Paid, paymentDate: new Date(new Date().getFullYear(), new Date().getMonth(), 10).toISOString().split('T')[0] },
        { id: '3', description: 'Conta de Luz', amount: 150, dueDate: new Date(new Date().getFullYear(), new Date().getMonth(), 20).toISOString().split('T')[0], type: TransactionType.Payable, status: TransactionStatus.Pending },
        { id: '4', description: 'Projeto Freelance', amount: 800, dueDate: new Date(new Date().getFullYear(), new Date().getMonth(), 25).toISOString().split('T')[0], type: TransactionType.Receivable, status: TransactionStatus.Pending },
        { id: '5', description: 'Internet', amount: 100, dueDate: new Date(new Date().getFullYear(), new Date().getMonth() + 1, 1).toISOString().split('T')[0], type: TransactionType.Payable, status: TransactionStatus.Pending },
      ];
      setTransactions(demoData);
    }
    setIsDataLoaded(true);
  }, []);

  useEffect(() => {
    if (isDataLoaded) {
      try {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(transactions));
      } catch (error) {
        console.error('Error writing to localStorage', error);
      }
    }
  }, [transactions, isDataLoaded]);

  const addTransaction = useCallback((transactionData: Omit<Transaction, 'id' | 'status'> & { installments: number }) => {
    const { installments, ...transaction } = transactionData;
    
    if (installments > 1) {
      const newTransactions: Transaction[] = [];
      const parentId = new Date().toISOString() + Math.random();
      for (let i = 1; i <= installments; i++) {
        const newDueDate = addMonths(new Date(`${transaction.dueDate}T00:00:00`), i - 1);
        
        newTransactions.push({
          ...transaction,
          id: `${parentId}-${i}`,
          status: TransactionStatus.Pending,
          description: `${transaction.description} (${i}/${installments})`,
          dueDate: newDueDate.toISOString().split('T')[0],
          installmentParentId: parentId,
          installmentNumber: i,
          totalInstallments: installments,
        });
      }
      setTransactions(prev => [...prev, ...newTransactions]);
    } else {
      const newTransaction: Transaction = {
        ...transaction,
        id: new Date().toISOString(),
        status: TransactionStatus.Pending,
      };
      setTransactions(prev => [...prev, newTransaction]);
    }
  }, []);

  const updateTransaction = useCallback((id: string, updatedData: Partial<Omit<Transaction, 'id'>>) => {
    setTransactions(prev =>
      prev.map(t => (t.id === id ? { ...t, ...updatedData } : t))
    );
  }, []);

  const deleteTransaction = useCallback((id: string) => {
    setTransactions(prev => prev.filter(t => t.id !== id));
  }, []);

  const markAsPaid = useCallback((id: string) => {
    setTransactions(prev =>
      prev.map(t =>
        t.id === id ? { ...t, status: TransactionStatus.Paid, paymentDate: new Date().toISOString().split('T')[0] } : t
      )
    );
  }, []);

  const revertToPending = useCallback((id: string) => {
    setTransactions(prev =>
      prev.map(t =>
        t.id === id ? { ...t, status: TransactionStatus.Pending, paymentDate: undefined } : t
      )
    );
  }, []);

  const pendingPayable = useMemo(() =>
    transactions.filter(t => t.type === TransactionType.Payable && t.status === TransactionStatus.Pending)
      .sort((a, b) => new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime()),
    [transactions]
  );

  const pendingReceivable = useMemo(() =>
    transactions.filter(t => t.type === TransactionType.Receivable && t.status === TransactionStatus.Pending)
      .sort((a, b) => new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime()),
    [transactions]
  );

  const history = useMemo(() =>
    transactions.filter(t => t.status === TransactionStatus.Paid)
      .sort((a, b) => new Date(b.paymentDate!).getTime() - new Date(a.paymentDate!).getTime()),
    [transactions]
  );
  
  const upcomingBills = useMemo(() => {
      const today = new Date();
      today.setHours(0,0,0,0);
      const next30Days = new Date(today);
      next30Days.setDate(today.getDate() + 30);

      return transactions
        .filter(t => t.status === TransactionStatus.Pending && new Date(t.dueDate) >= today && new Date(t.dueDate) <= next30Days)
        .sort((a,b) => new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime());
  }, [transactions]);


  return {
    transactions,
    addTransaction,
    updateTransaction,
    deleteTransaction,
    markAsPaid,
    revertToPending,
    pendingPayable,
    pendingReceivable,
    history,
    upcomingBills
  };
};