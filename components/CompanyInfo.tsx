
import React, { useState, useEffect } from 'react';
import type { CompanyInfo as CompanyInfoType } from '../types';

interface CompanyInfoProps {
  companyInfo: CompanyInfoType;
  onSave: (data: CompanyInfoType) => void;
}

const CompanyInfo: React.FC<CompanyInfoProps> = ({ companyInfo, onSave }) => {
  const [formData, setFormData] = useState<CompanyInfoType>(companyInfo);
  const [isSaved, setIsSaved] = useState(false);

  useEffect(() => {
    setFormData(companyInfo);
  }, [companyInfo]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(formData);
    setIsSaved(true);
    setTimeout(() => setIsSaved(false), 3000); // Hide message after 3 seconds
  };

  return (
    <div className="bg-white p-4 sm:p-6 rounded-xl shadow-md border border-gray-300">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label htmlFor="fantasyName" className="block text-sm font-medium text-gray-700">Nome Fantasia</label>
          <input type="text" id="fantasyName" name="fantasyName" value={formData.fantasyName} onChange={handleChange} required className="mt-1 block w-full px-3 py-2 bg-white border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-primary focus:border-primary sm:text-sm" />
        </div>
        <div>
          <label htmlFor="legalName" className="block text-sm font-medium text-gray-700 ">Razão Social</label>
          <input type="text" id="legalName" name="legalName" value={formData.legalName} onChange={handleChange} required className="mt-1 block w-full px-3 py-2 bg-white border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-primary focus:border-primary sm:text-sm" />
        </div>
        <div>
          <label htmlFor="address1" className="block text-sm font-medium text-gray-700 ">Endereço (Linha 1)</label>
          <input type="text" id="address1" name="address1" value={formData.address1} onChange={handleChange} required className="mt-1 block w-full px-3 py-2 bg-white border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-primary focus:border-primary sm:text-sm" />
        </div>
        <div>
          <label htmlFor="address2" className="block text-sm font-medium text-gray-700 ">Endereço (Linha 2)</label>
          <input type="text" id="address2" name="address2" value={formData.address2} onChange={handleChange} required className="mt-1 block w-full px-3 py-2 bg-white border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-primary focus:border-primary sm:text-sm" />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label htmlFor="phone" className="block text-sm font-medium text-gray-700 ">Telefone(s)</label>
              <input type="text" id="phone" name="phone" value={formData.phone} onChange={handleChange} required className="mt-1 block w-full px-3 py-2 bg-white border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-primary focus:border-primary sm:text-sm" />
            </div>
            <div>
              <label htmlFor="cnpj" className="block text-sm font-medium text-gray-700 ">CNPJ</label>
              <input type="text" id="cnpj" name="cnpj" value={formData.cnpj} onChange={handleChange} required className="mt-1 block w-full px-3 py-2 bg-white border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-primary focus:border-primary sm:text-sm" />
            </div>
            <div>
              <label htmlFor="ie" className="block text-sm font-medium text-gray-700 ">Inscrição Estadual</label>
              <input type="text" id="ie" name="ie" value={formData.ie} onChange={handleChange} required className="mt-1 block w-full px-3 py-2 bg-white border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-primary focus:border-primary sm:text-sm" />
            </div>
        </div>
        <div className="flex justify-end items-center pt-2">
            {isSaved && <span className="text-sm text-green-600 ">Informações salvas com sucesso!</span>}
          <button type="submit" className="px-6 py-2 text-sm font-medium text-white bg-primary rounded-md hover:bg-purple-600">
            Salvar
          </button>
        </div>
      </form>
    </div>
  );
};

export default CompanyInfo;
