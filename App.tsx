
import React, { useState, useMemo } from 'react';
import { useTransactions } from './hooks/useTransactions';
import { useClients } from './hooks/useClients';
import { useCompanyInfo } from './hooks/useCompanyInfo';
import { Transaction, Client, TransactionType } from './types';
import { generateReceipt } from './utils/pdfGenerator';
import Sidebar from './components/Sidebar';
import Dashboard from './components/Dashboard';
import TransactionList from './components/TransactionList';
import TransactionModal from './components/TransactionModal';
import ClientList from './components/ClientList';
import ClientModal from './components/ClientModal';
import ClientDetail from './components/ClientDetail';
import ConfirmationModal from './components/ConfirmationModal';
import CompanyInfo from './components/CompanyInfo';
import { Menu, Plus } from 'lucide-react';

export type View = 'dashboard' | 'payable' | 'receivable' | 'history' | 'clients' | 'company';

export default function App() {
  const [activeView, setActiveView] = useState<View>('dashboard');
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  
  const { 
    transactions,
    pendingPayable, 
    pendingReceivable, 
    history, 
    upcomingBills,
    addTransaction,
    updateTransaction,
    deleteTransaction,
    markAsPaid,
    revertToPending,
  } = useTransactions();
  
  const {
    clients,
    addClient,
    updateClient,
    deleteClient
  } = useClients();
  
  const {
    companyInfo,
    updateCompanyInfo
  } = useCompanyInfo();

  const [isTransactionModalOpen, setIsTransactionModalOpen] = useState(false);
  const [editingTransaction, setEditingTransaction] = useState<Transaction | null>(null);
  const [defaultTransactionType, setDefaultTransactionType] = useState<TransactionType | undefined>();

  const [isClientModalOpen, setIsClientModalOpen] = useState(false);
  const [editingClient, setEditingClient] = useState<Client | null>(null);
  
  const [selectedClient, setSelectedClient] = useState<Client | null>(null);

  const [confirmationState, setConfirmationState] = useState({
    isOpen: false,
    title: '',
    message: '',
    onConfirm: () => {},
    confirmButtonText: 'Confirmar',
    confirmButtonClass: 'bg-danger hover:bg-red-600'
  });

  const showConfirmation = (config: Omit<typeof confirmationState, 'isOpen' | 'onConfirm'> & { onConfirm: () => void }) => {
    setConfirmationState({ ...config, isOpen: true });
  };

  const closeConfirmation = () => {
    setConfirmationState(prev => ({ ...prev, isOpen: false }));
  }

  const handleAddTransactionClick = (type?: TransactionType) => {
    setEditingTransaction(null);
    setDefaultTransactionType(type);
    setIsTransactionModalOpen(true);
  };
  
  const handleEditTransactionClick = (transaction: Transaction) => {
    setEditingTransaction(transaction);
    setDefaultTransactionType(undefined);
    setIsTransactionModalOpen(true);
  };

  const handleDeleteTransaction = (id: string) => {
    showConfirmation({
        title: 'Confirmar Exclusão',
        message: 'Tem certeza que deseja excluir esta transação? Esta ação não pode ser desfeita.',
        onConfirm: () => {
            deleteTransaction(id);
            closeConfirmation();
        },
        confirmButtonText: 'Excluir',
        confirmButtonClass: 'bg-danger hover:bg-red-600'
    });
  };

  const handleMarkAsPaid = (id: string) => {
      showConfirmation({
          title: 'Confirmar Pagamento',
          message: 'Deseja marcar esta transação como paga/recebida?',
          onConfirm: () => {
              markAsPaid(id);
              closeConfirmation();
          },
          confirmButtonText: 'Confirmar',
          confirmButtonClass: 'bg-secondary hover:bg-green-600'
      });
  };

  const handleGenerateReceipt = (transaction: Transaction) => {
    const client = clients.find(c => c.id === transaction.clientId);
    generateReceipt(transaction, companyInfo, client);
  };

  const handleAddClientClick = () => {
    setEditingClient(null);
    setIsClientModalOpen(true);
  };

  const handleEditClientClick = (client: Client) => {
    setEditingClient(client);
    setIsClientModalOpen(true);
  };
  
  const handleViewClient = (client: Client) => {
    setSelectedClient(client);
  };

  const handleBackToClients = () => {
    setSelectedClient(null);
  };

  const clientTransactions = useMemo(() => {
    if (!selectedClient) return [];
    return transactions
      .filter(t => t.clientId === selectedClient.id)
      .sort((a, b) => new Date(b.dueDate).getTime() - new Date(a.dueDate).getTime());
  }, [selectedClient, transactions]);

  const viewTitles: Record<View, string> = {
    dashboard: 'Dashboard',
    payable: 'Contas a Pagar',
    receivable: 'Contas a Receber',
    history: 'Histórico de Transações',
    clients: 'Clientes',
    company: 'Informações da Empresa'
  };
  
  const currentTitle = useMemo(() => {
    if (activeView === 'clients' && selectedClient) {
        return selectedClient.name;
    }
    return viewTitles[activeView];
  }, [activeView, selectedClient]);
  
  const renderHeaderActions = () => {
    const currentView = activeView;
    if (currentView === 'payable' || currentView === 'receivable' || currentView === 'dashboard') {
      return (
        <button 
          onClick={() => handleAddTransactionClick(currentView === 'payable' ? TransactionType.Payable : currentView === 'receivable' ? TransactionType.Receivable : undefined)} 
          className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-gradient-to-r from-purple-600 to-blue-600 rounded-lg hover:opacity-90 transition-colors"
        >
          <Plus size={18} />
          <span className="hidden sm:inline">Nova Transação</span>
        </button>
      );
    }
    if (currentView === 'clients' && !selectedClient) {
      return (
        <button onClick={handleAddClientClick} className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-gradient-to-r from-purple-600 to-blue-600 rounded-lg hover:opacity-90 transition-colors">
          <Plus size={18} />
          <span className="hidden sm:inline">Novo Cliente</span>
        </button>
      );
    }
    return null;
  };


  const renderContent = () => {
    switch (activeView) {
      case 'dashboard':
        return <Dashboard 
                  payable={pendingPayable} 
                  receivable={pendingReceivable} 
                  upcoming={upcomingBills}
                  history={history}
                  onViewChange={(view) => {
                    setSelectedClient(null);
                    setActiveView(view);
                  }}
                />;
      case 'payable':
        return <TransactionList 
                  transactions={pendingPayable}
                  clients={clients}
                  onMarkAsPaid={handleMarkAsPaid}
                  onEdit={handleEditTransactionClick}
                  onDelete={handleDeleteTransaction}
                />;
      case 'receivable':
        return <TransactionList 
                  transactions={pendingReceivable}
                  clients={clients}
                  onMarkAsPaid={handleMarkAsPaid}
                  onEdit={handleEditTransactionClick}
                  onDelete={handleDeleteTransaction}
                />;
      case 'history':
        return <TransactionList 
                  transactions={history}
                  clients={clients}
                  isHistory={true}
                  onRevertToPending={revertToPending}
                  onGenerateReceipt={handleGenerateReceipt}
                />;
      case 'clients':
        if (selectedClient) {
            return <ClientDetail 
                client={selectedClient}
                transactions={clientTransactions}
                onBack={handleBackToClients}
                onEditTransaction={handleEditTransactionClick}
                onDeleteTransaction={handleDeleteTransaction}
                onMarkTransactionAsPaid={handleMarkAsPaid}
                onRevertTransactionToPending={revertToPending}
                onGenerateReceipt={handleGenerateReceipt}
            />
        }
        return <ClientList 
                  clients={clients}
                  onEditClient={handleEditClientClick}
                  onDeleteClient={deleteClient}
                  onViewClient={handleViewClient}
                />;
      case 'company':
        return <CompanyInfo 
                  companyInfo={companyInfo}
                  onSave={updateCompanyInfo}
                />;
      default:
        return null;
    }
  };

  return (
    <div className="flex h-screen bg-light  text-gray-800  font-sans">
      <Sidebar 
        activeView={activeView} 
        setActiveView={(view) => {
          setSelectedClient(null);
          setActiveView(view)
        }} 
        isOpen={isSidebarOpen}
        setIsOpen={setIsSidebarOpen}
      />
      <div className="flex flex-col flex-1 min-w-0">
         <header className="flex items-center justify-between p-4 border-b  bg-white  flex-shrink-0">
            <div className="flex items-center truncate">
                <button 
                  className="p-1 mr-3 text-gray-600  lg:hidden"
                  onClick={() => setIsSidebarOpen(true)}
                  aria-label="Abrir menu"
                >
                  <Menu size={24} />
                </button>
                <h1 className="text-xl leading-8 sm:text-2xl font-bold text-gray-900  truncate">{currentTitle}</h1>
            </div>
            <div className="flex items-center">
              {renderHeaderActions()}
            </div>
        </header>
        <main className="flex-1 p-4 sm:p-6 lg:p-8 overflow-y-auto">
          <div className="max-w-7xl mx-auto">
            {renderContent()}
          </div>
        </main>
      </div>

      {isTransactionModalOpen && (
        <TransactionModal
          isOpen={isTransactionModalOpen}
          onClose={() => {
            setIsTransactionModalOpen(false);
            setDefaultTransactionType(undefined);
          }}
          onSave={(data) => {
            if (editingTransaction) {
              const { installments, ...updateData } = data;
              updateTransaction(editingTransaction.id, updateData);
            } else {
              addTransaction(data);
            }
            setIsTransactionModalOpen(false);
            setDefaultTransactionType(undefined);
          }}
          transaction={editingTransaction}
          clients={clients}
          defaultType={defaultTransactionType}
        />
      )}

      {isClientModalOpen && (
        <ClientModal
          isOpen={isClientModalOpen}
          onClose={() => setIsClientModalOpen(false)}
          onSave={(data) => {
            if (editingClient) {
              updateClient(editingClient.id, data);
            } else {
              addClient(data);
            }
            setIsClientModalOpen(false);
          }}
          client={editingClient}
        />
      )}
      
      {confirmationState.isOpen && (
        <ConfirmationModal
            isOpen={confirmationState.isOpen}
            title={confirmationState.title}
            message={confirmationState.message}
            onConfirm={confirmationState.onConfirm}
            onClose={closeConfirmation}
            confirmButtonText={confirmationState.confirmButtonText}
            confirmButtonClass={confirmationState.confirmButtonClass}
        />
      )}
    </div>
  );
}
