import jsPDF from 'jspdf';
import { Transaction, Client, CompanyInfo } from '../types';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';

export const generateReceipt = (transaction: Transaction, companyInfo: CompanyInfo, client?: Client) => {
    const doc = new jsPDF('p', 'pt', 'a4'); // Usando pontos para controle mais fino
    const pageWidth = doc.internal.pageSize.getWidth();
    const pageHeight = doc.internal.pageSize.getHeight();
    const margin = 40;

    // Cor de fundo para imitar o papel da nota fiscal
    doc.setFillColor(243, 241, 216); // Um tom de amarelo/bege claro
    doc.rect(0, 0, pageWidth, pageHeight, 'F');
    
    let y = 50;

    // --- Cabeçalho ---
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(16);
    doc.text(companyInfo.fantasyName, pageWidth / 2, y, { align: 'center' });
    y += 20;

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(10);
    doc.text(companyInfo.legalName, pageWidth / 2, y, { align: 'center' });
    y += 15;
    doc.text(companyInfo.address1, pageWidth / 2, y, { align: 'center' });
    y += 15;
    doc.text(companyInfo.address2, pageWidth / 2, y, { align: 'center' });
    y += 15;
    doc.text(companyInfo.phone, pageWidth / 2, y, { align: 'center' });
    y += 20;

    doc.text(`CNPJ: ${companyInfo.cnpj}`, margin, y);
    doc.text(`IE: ${companyInfo.ie}`, pageWidth - margin, y, { align: 'right' });
    y += 20;
    
    // --- Informações do Cliente e Data ---
    doc.setLineWidth(1.5);
    doc.line(margin, y, pageWidth - margin, y);
    y += 15;

    doc.setFont('helvetica', 'bold');
    doc.text('CLIENTE:', margin, y);
    doc.setFont('helvetica', 'normal');
    doc.text(client?.name || 'CONSUMIDOR FINAL', margin + 50, y);
    y += 20;

    const paymentDate = transaction.paymentDate 
        ? format(new Date(`${transaction.paymentDate}T00:00:00`), "dd/MM/yyyy HH:mm", { locale: ptBR })
        : 'N/A';
    doc.text(paymentDate, margin, y);

    // Caixa do Número do Comprovante
    const receiptBoxX = pageWidth - margin - 140;
    const receiptBoxY = y - 15;
    doc.setLineWidth(1);
    doc.line(receiptBoxX, receiptBoxY, pageWidth - margin, receiptBoxY); // Topo
    doc.line(receiptBoxX, receiptBoxY, receiptBoxX, receiptBoxY + 30); // Esquerda
    doc.line(pageWidth - margin, receiptBoxY, pageWidth - margin, receiptBoxY + 30); // Direita
    doc.line(receiptBoxX, receiptBoxY + 30, pageWidth - margin, receiptBoxY + 30); // Fundo
    
    doc.setFontSize(8);
    doc.text('COMPROVANTE DE VENDA', receiptBoxX + 5, receiptBoxY + 8);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(12);
    doc.text(`Nº ${transaction.id.substring(0, 6).toUpperCase()}`, receiptBoxX + 5, receiptBoxY + 22);

    y += 25;
    
    doc.setLineWidth(1.5);
    doc.line(margin, y, pageWidth - margin, y);
    y += 25;


    // --- Seção de Detalhes ---
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(12);
    doc.text('Detalhes da Transação', margin, y);
    y += 25;
    
    doc.setFontSize(11);
    const labelX = margin + 10;
    const valueX = margin + 140;

    doc.setFont('helvetica', 'bold');
    doc.text('Nome:', labelX, y);
    doc.setFont('helvetica', 'normal');
    doc.text(client?.name || 'N/A', valueX, y);
    y += 20;

    doc.setFont('helvetica', 'bold');
    doc.text('Descrição:', labelX, y);
    doc.setFont('helvetica', 'normal');
    const splitDescription = doc.splitTextToSize(transaction.description, pageWidth - margin - valueX);
    doc.text(splitDescription, valueX, y);
    y += (splitDescription.length * 15);
    
    doc.setFont('helvetica', 'bold');
    doc.text('Tipo:', labelX, y);
    doc.setFont('helvetica', 'normal');
    doc.text(transaction.type === 'RECEIVABLE' ? 'Receita' : 'Despesa', valueX, y);
    y += 20;

    doc.setFont('helvetica', 'bold');
    const formattedPaymentDate = transaction.paymentDate 
        ? format(new Date(`${transaction.paymentDate}T00:00:00`), 'dd/MM/yyyy', { locale: ptBR })
        : 'N/A';
    doc.text('Data do Pagamento:', labelX, y);
    doc.setFont('helvetica', 'normal');
    doc.text(formattedPaymentDate, valueX, y);
    y += 30;
    
    // --- Seção do Total ---
    doc.setLineWidth(1.5);
    doc.line(margin, y, pageWidth - margin, y);
    y += 25;

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(14);

    doc.text('Valor Pago', margin, y);
    const amountText = transaction.amount.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
    doc.text(amountText, pageWidth - margin, y, { align: 'right' });
    y += 25;

    doc.setLineWidth(1.5);
    doc.line(margin, y, pageWidth - margin, y);
    y += 40;
    
    // --- Rodapé ---
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(12);
    doc.text('* OBRIGADO E VOLTE SEMPRE *', pageWidth / 2, y, { align: 'center'});

    doc.save(`recibo_${transaction.id.substring(0, 8)}.pdf`);
};