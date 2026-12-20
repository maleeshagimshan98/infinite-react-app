/**
 * Copyright - 2026 - Maleesha Gimshan (github.com/maleeshagimshan98)
 */

import type React from 'react';

export interface TableStyles {
  table?: string;
  thead?: string;
  tbody?: string;
  tr?: string;
  th?: string;
  td?: string;
}

export interface Column {
  label: string;
  accessor: string;
  render?: (value: string, row: Record<string, string>) => React.ReactNode;
  onClick?: () => void;
}

export type GenericTableProps = {
  columns: Column[];
  data: Record<string, string>[];
};

const GenericTable: React.FC<GenericTableProps> = ({ columns, data }) => {
  return (
    <table className="w-full overflow-hidden rounded-lg bg-white shadow-md">
      <thead>
        <tr className="bg-gray-100 text-left">
          {columns.map((col) => (
            <th key={col.accessor} className="px-4 py-2">
              {col.label}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {data.map((row, idx) => (
          <tr key={idx} className="border-t">
            {columns.map((col) => (
              <td key={col.accessor} className="px-4 py-2">
                {col.render ? col.render(row[col.accessor], row) : row[col.accessor]}
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  );
};

export { GenericTable };
