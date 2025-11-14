import React, { useState } from 'react';
import type { View } from '../App';
import { LayoutDashboard, ArrowLeftRight, TrendingUp, History, X, DollarSign, Users, Building2 } from 'lucide-react';

interface SidebarProps {
  activeView: View;
  setActiveView: (view: View) => void;
  isOpen: boolean;
  setIsOpen: (isOpen: boolean) => void;
}

const navItems = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'payable', label: 'Contas a Pagar', icon: ArrowLeftRight },
  { id: 'receivable', label: 'Contas a Receber', icon: TrendingUp },
  { id: 'history', label: 'Histórico', icon: History },
  { id: 'clients', label: 'Clientes', icon: Users },
  { id: 'company', label: 'Empresa', icon: Building2 },
];

interface NavLinkProps {
  id: View;
  label: string;
  icon: React.ElementType;
  isActive: boolean;
  onClick: (id: View) => void;
}

const NavLink: React.FC<NavLinkProps> = ({ id, label, icon: Icon, isActive, onClick }) => (
  <button
    onClick={() => onClick(id)}
    className={`flex items-center w-full px-4 py-3 text-sm font-medium rounded-lg transition-colors duration-200 ${
      isActive
        ? 'bg-gradient-to-r from-purple-600 to-blue-600 text-white'
        : 'text-gray-600 hover:bg-gray-200'
    }`}
  >
    <Icon className="w-5 h-5 mr-3" />
    <span className="truncate">{label}</span>
  </button>
);


const Sidebar: React.FC<SidebarProps> = ({ activeView, setActiveView, isOpen, setIsOpen }) => {

  const handleItemClick = (id: View) => {
    setActiveView(id);
    setIsOpen(false);
  };

  return (
    <>
      {/* Overlay for mobile */}
      <div
        className={`fixed inset-0 bg-black bg-opacity-50 z-20 transition-opacity lg:hidden ${isOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}
        onClick={() => setIsOpen(false)}
        aria-hidden="true"
      ></div>

      <aside className={`fixed lg:relative z-30 flex-shrink-0 w-56 h-full bg-white  border-r  transition-transform duration-300 ease-in-out ${isOpen ? 'translate-x-0' : '-translate-x-full'} lg:translate-x-0`}>
        <div className="flex flex-col h-full p-4">
          <div className="flex items-center justify-between mb-8">
             <div className="flex items-center">
                <div className="p-2 bg-primary rounded-lg">
                    <DollarSign className="w-8 h-8 text-white" />
                </div>
                <h1 className="ml-3 text-xl font-bold text-gray-800">Payee</h1>
             </div>
             <button className="lg:hidden p-1 text-gray-600" onClick={() => setIsOpen(false)} aria-label="Fechar menu">
                <X size={24} />
            </button>
          </div>
          <nav className="flex-1 space-y-2">
            {navItems.map((item) => (
              <NavLink
                key={item.id}
                id={item.id as View}
                label={item.label}
                icon={item.icon}
                isActive={activeView === item.id}
                onClick={handleItemClick}
              />
            ))}
          </nav>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;
