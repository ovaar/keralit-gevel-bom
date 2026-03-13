import React from 'react';
import { BOMItem, BOMCategory } from '../types';

interface BOMTableProps {
  items: BOMItem[];
}

export const BOMTable: React.FC<BOMTableProps> = ({ items }) => {
  const total = items.reduce((sum, item) => sum + item.priceTotal, 0);

  const groupedItems = items.reduce((acc, item) => {
    if (!acc[item.category]) {
      acc[item.category] = [];
    }
    acc[item.category].push(item);
    return acc;
  }, {} as Record<string, BOMItem[]>);

  const categoriesOrder: BOMCategory[] = [
    'Gevelpanelen',
    'Afwerk- en hulpprofielen',
    'Hoeksysteem (overlappend)',
    'Hoeksysteem (massief)',
    'Eindkapsysteem (incl. connector)',
    'Regelwerk & Folie'
  ];

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
      <div className="px-6 py-4 border-b border-gray-200 bg-gray-50">
        <h3 className="text-lg font-semibold text-gray-900">Bill of Materials</h3>
        <p className="text-sm text-gray-500">Estimated materials and costs based on Keralit price list</p>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-gray-50 text-gray-500 text-xs uppercase tracking-wider">
              <th className="px-6 py-3 font-medium">Order Nr.</th>
              <th className="px-6 py-3 font-medium">Description</th>
              <th className="px-6 py-3 font-medium text-right">Quantity</th>
              <th className="px-6 py-3 font-medium text-right">Price (excl. BTW)</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {categoriesOrder.map((category) => {
              const categoryItems = groupedItems[category];
              if (!categoryItems || categoryItems.length === 0) return null;

              return (
                <React.Fragment key={category}>
                  <tr className="bg-indigo-50/50">
                    <td colSpan={4} className="px-6 py-3 text-sm font-semibold text-indigo-900 border-t border-b border-indigo-100">
                      {category}
                    </td>
                  </tr>
                  {categoryItems.map((item) => (
                    <tr key={item.orderNr} className="hover:bg-gray-50 transition-colors">
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                        {item.orderNr}
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-600">
                        {item.name}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 text-right">
                        {item.packs} pack{item.packs > 1 ? 's' : ''} <br/>
                        <span className="text-xs text-gray-500">({item.totalPieces} pieces total)</span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 text-right">
                        € {item.priceTotal.toFixed(2)}
                      </td>
                    </tr>
                  ))}
                </React.Fragment>
              );
            })}
          </tbody>
          <tfoot>
            <tr className="bg-gray-50 font-medium text-gray-700 border-t-2 border-gray-200">
              <td colSpan={3} className="px-6 py-3 text-right">Subtotal (excl. BTW):</td>
              <td className="px-6 py-3 text-right">€ {total.toFixed(2)}</td>
            </tr>
            <tr className="bg-gray-50 font-medium text-gray-700">
              <td colSpan={3} className="px-6 py-3 text-right">BTW (21%):</td>
              <td className="px-6 py-3 text-right">€ {(total * 0.21).toFixed(2)}</td>
            </tr>
            <tr className="bg-gray-100 font-bold text-gray-900 border-t border-gray-200">
              <td colSpan={3} className="px-6 py-4 text-right">Total Estimated Cost (incl. BTW):</td>
              <td className="px-6 py-4 text-right">€ {(total * 1.21).toFixed(2)}</td>
            </tr>
          </tfoot>
        </table>
      </div>
    </div>
  );
};
