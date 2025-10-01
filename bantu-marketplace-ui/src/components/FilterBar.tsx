import React from 'react';
import { HardwareType, HardwareProvider, RentalStatus } from '../types/hardware';

interface FilterBarProps {
  filter: { type?: HardwareType; provider?: HardwareProvider; status?: RentalStatus };
  onFilterChange: (filter: any) => void;
  search: string;
  onSearchChange: (val: string) => void;
}

export const FilterBar: React.FC<FilterBarProps> = ({ filter, onFilterChange, search, onSearchChange }) => (
  <div className="filter-bar">
    <input
      type="text"
      value={search}
      onChange={e => onSearchChange(e.target.value)}
      placeholder="Search hardware..."
      style={{ marginRight: 8 }}
    />
    <select value={filter.type || ''} onChange={e => onFilterChange({ ...filter, type: e.target.value })}>
      <option value="">All Types</option>
      <option value="GPU">GPU</option>
      <option value="CPU">CPU</option>
    </select>
    <select value={filter.provider || ''} onChange={e => onFilterChange({ ...filter, provider: e.target.value })}>
      <option value="">All Providers</option>
      <option value="AWS">AWS</option>
      <option value="Azure">Azure</option>
      <option value="GoogleCloud">Google Cloud</option>
      <option value="Custom">Custom</option>
    </select>
    <select value={filter.status || ''} onChange={e => onFilterChange({ ...filter, status: e.target.value })}>
      <option value="">All Status</option>
      <option value="available">Available</option>
      <option value="rented">Rented</option>
      <option value="maintenance">Maintenance</option>
    </select>
  </div>
);

export default FilterBar;
