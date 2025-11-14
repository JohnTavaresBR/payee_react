import { useState, useEffect, useCallback } from 'react';
import { Client } from '../types';

const STORAGE_KEY = 'financial_clients';

const getInitialState = (): Client[] => {
  try {
    const item = window.localStorage.getItem(STORAGE_KEY);
    return item ? JSON.parse(item) : [];
  } catch (error) {
    console.error('Error reading from localStorage', error);
    return [];
  }
};

export const useClients = () => {
  const [clients, setClients] = useState<Client[]>(getInitialState);
  const [isDataLoaded, setIsDataLoaded] = useState(false);

  useEffect(() => {
    // Add some default data if storage is empty, for demo purposes
    if (localStorage.getItem(STORAGE_KEY) === null) {
      const demoData: Client[] = [
        { id: '1', name: 'Empresa de Software ABC', email: 'contato@abc.com', phone: '11987654321' },
        { id: '2', name: 'John Doe Freelancer', email: 'john.doe@email.com', phone: '21912345678' },
      ];
      setClients(demoData);
    }
    setIsDataLoaded(true);
  }, []);

  useEffect(() => {
    if (isDataLoaded) {
      try {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(clients));
      } catch (error) {
        console.error('Error writing to localStorage', error);
      }
    }
  }, [clients, isDataLoaded]);

  const addClient = useCallback((clientData: Omit<Client, 'id'>) => {
    const newClient: Client = {
      ...clientData,
      id: new Date().toISOString(),
    };
    setClients(prev => [...prev, newClient]);
  }, []);

  const updateClient = useCallback((id: string, updatedData: Partial<Omit<Client, 'id'>>) => {
    setClients(prev =>
      prev.map(c => (c.id === id ? { ...c, ...updatedData } : c))
    );
  }, []);

  const deleteClient = useCallback((id: string) => {
    setClients(prev => prev.filter(c => c.id !== id));
  }, []);

  return {
    clients,
    addClient,
    updateClient,
    deleteClient,
  };
};