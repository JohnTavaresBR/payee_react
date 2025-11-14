
import React, { useMemo } from 'react';
import type { Transaction } from '../types';
import type { View } from '../App';
import { DollarSign, ArrowUpCircle, ArrowDownCircle, AlertTriangle } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';

interface DashboardProps {
  payable: Transaction[];
  receivable: Transaction[];
  upcoming: Transaction[];
  history: Transaction[];
  onViewChange: (view: View) => void;
}

const StatCard: React.FC<{ title: string; amount: number; icon: React.ReactNode; color: string; badgeColor: string; onClick: () => void }> = ({ title, amount, icon, color, badgeColor, onClick }) => (
  <div onClick={onClick} className="bg-gradient-to-br from-white to-gray-50 p-8 rounded-2xl shadow-lg border border-gray-200 cursor-pointer hover:shadow-xl hover:scale-105 transition-all duration-300">
    <div className="flex items-center justify-between">
      <div className="flex-1">
        <p className="text-sm font-medium text-gray-600 mb-1">{title}</p>
        <p className={`text-3xl font-bold ${badgeColor.replace('bg-', 'text-').replace('-500', '-600')}`}>
          {amount.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
        </p>
      </div>
      <div className="text-4xl text-gray-600">
        {icon}
      </div>
    </div>
  </div>
);

const BalanceChart: React.FC<{data: any[]}> = ({ data }) => {
    return (
        <div className="bg-white p-6 rounded-xl shadow-md border border-gray-300 h-96">
            <h3 className="text-lg font-semibold mb-4">Balanço Mensal</h3>
             <ResponsiveContainer width="100%" height="100%">
                <BarChart data={data} margin={{ top: 5, right: 20, left: 10, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(128, 128, 128, 0.2)" />
                    <XAxis dataKey="name" tick={{ fill: 'rgb(107 114 128)' }} />
                    <YAxis tickFormatter={(value) => `R$${value/1000}k`} tick={{ fill: 'rgb(107 114 128)' }} />
                    <Tooltip
                        contentStyle={{
                            backgroundColor: 'rgba(255, 255, 255, 0.9)',
                            borderColor: 'rgba(128, 128, 128, 0.5)',
                            color: 'black',
                            borderRadius: '0.5rem'
                        }}
                        formatter={(value: number) => value.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
                    />
                    <Legend />
                    <Bar dataKey="Recebido" fill="#10B981" radius={[4, 4, 0, 0]} />
                    <Bar dataKey="Pago" fill="#EF4444" radius={[4, 4, 0, 0]} />
                </BarChart>
            </ResponsiveContainer>
        </div>
    );
};


const Dashboard: React.FC<DashboardProps> = ({ payable, receivable, upcoming, history, onViewChange }) => {
  const totalPayable = useMemo(() => payable.reduce((sum, t) => sum + t.amount, 0), [payable]);
  const totalReceivable = useMemo(() => receivable.reduce((sum, t) => sum + t.amount, 0), [receivable]);
  
  const chartData = useMemo(() => {
    const months = Array.from({ length: 6 }, (_, i) => {
        const d = new Date();
        d.setMonth(d.getMonth() - i);
        return { name: format(d, 'MMM', { locale: ptBR }), Recebido: 0, Pago: 0 };
    }).reverse();

    history.forEach(t => {
        const month = format(new Date(t.paymentDate!), 'MMM', { locale: ptBR });
        const monthData = months.find(m => m.name === month);
        if (monthData) {
            if (t.type === 'RECEIVABLE') monthData.Recebido += t.amount;
            else monthData.Pago += t.amount;
        }
    });

    return months;
  }, [history]);
  
  const formatDate = (dateString: string) => {
    return format(new Date(`${dateString}T00:00:00`), "dd 'de' MMMM", { locale: ptBR });
  };
  
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <StatCard title="Saldo a Receber" amount={totalReceivable} icon={<ArrowUpCircle className="text-white" />} color="bg-green-500" badgeColor="bg-green-500" onClick={() => onViewChange('receivable')} />
        <StatCard title="Saldo a Pagar" amount={totalPayable} icon={<ArrowDownCircle className="text-white" />} color="bg-red-500" badgeColor="bg-red-500" onClick={() => onViewChange('payable')} />
        <StatCard title="Balanço Pendente" amount={totalReceivable - totalPayable} icon={<DollarSign className="text-white" />} color="bg-yellow-500" badgeColor="bg-yellow-500" onClick={() => {}} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
            <BalanceChart data={chartData} />
        </div>
        <div className="bg-white p-6 rounded-xl shadow-md border border-gray-300">
          <h3 className="text-lg font-semibold mb-4">Próximos Vencimentos</h3>
          <div className="space-y-4 max-h-80 overflow-y-auto pr-2">
            {upcoming.length > 0 ? (
              upcoming.map(t => (
                <div key={t.id} className="flex items-center justify-between text-sm">
                  <div>
                    <p className="font-medium text-gray-800">{t.description}</p>
                    <p className="text-xs text-gray-500">Vence em: {formatDate(t.dueDate)}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    {t.type === 'RECEIVABLE' && <span className="text-xs font-medium text-green-800 bg-green-100 rounded-full px-2 py-0.5">{t.amount.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}</span>}
                    {t.type === 'PAYABLE' && <span className="text-xs font-medium text-red-800 bg-red-100 rounded-full px-2 py-0.5">{t.amount.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}</span>}
                  </div>
                </div>
              ))
            ) : (
              <div className="flex flex-col items-center justify-center text-center text-gray-500 py-8">
                <AlertTriangle size={32} className="mb-2"/>
                <p>Nenhuma conta a vencer nos próximos 30 dias.</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
