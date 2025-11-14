import { useState, useEffect, useCallback } from 'react';
import { CompanyInfo } from '../types';

const STORAGE_KEY = 'financial_company_info';

const getInitialState = (): CompanyInfo => {
  try {
    const item = window.localStorage.getItem(STORAGE_KEY);
    return item ? JSON.parse(item) : {
        fantasyName: 'NOME DE FANTASIA',
        legalName: 'NOME DA RAZÃO SOCIAL COM. DE INFORMÁTICA LTDA-ME',
        address1: 'Rua dos Equipamentos, 9 - Sobreloja 101 e 102',
        address2: 'Centro - 20000-000 - Rio de Janeiro/RJ',
        phone: '(21) 1111-2222 / 3344-5566',
        cnpj: '11.111.111/0001-11',
        ie: '11.222.333',
    };
  } catch (error) {
    console.error('Error reading from localStorage', error);
    return {
        fantasyName: '',
        legalName: '',
        address1: '',
        address2: '',
        phone: '',
        cnpj: '',
        ie: '',
    };
  }
};

export const useCompanyInfo = () => {
  const [companyInfo, setCompanyInfo] = useState<CompanyInfo>(getInitialState);
  const [isDataLoaded, setIsDataLoaded] = useState(false);

  useEffect(() => {
    // This effect ensures we have the data on first render
    if (!isDataLoaded) {
      setCompanyInfo(getInitialState());
      setIsDataLoaded(true);
    }
  }, [isDataLoaded]);

  useEffect(() => {
    if (isDataLoaded) {
      try {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(companyInfo));
      } catch (error) {
        console.error('Error writing to localStorage', error);
      }
    }
  }, [companyInfo, isDataLoaded]);

  const updateCompanyInfo = useCallback((updatedData: CompanyInfo) => {
    setCompanyInfo(updatedData);
  }, []);

  return {
    companyInfo,
    updateCompanyInfo,
  };
};