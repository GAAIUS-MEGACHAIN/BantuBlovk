import React from 'react';

interface SortBarProps {
  sort: string;
  sortDir: 'asc' | 'desc';
  onSortChange: (sort: string) => void;
  onSortDirChange: (dir: 'asc' | 'desc') => void;
}

export const SortBar: React.FC<SortBarProps> = ({ sort, sortDir, onSortChange, onSortDirChange }) => (
  <div className="sort-bar">
    <select value={sort} onChange={e => onSortChange(e.target.value)}>
      <option value="price">Price</option>
      <option value="performance">Performance</option>
    </select>
    <select value={sortDir} onChange={e => onSortDirChange(e.target.value as 'asc' | 'desc')}>
      <option value="asc">Ascending</option>
      <option value="desc">Descending</option>
    </select>
  </div>
);

export default SortBar;
