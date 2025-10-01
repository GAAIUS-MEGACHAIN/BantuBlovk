import React from 'react';
import { Hardware } from '../types/hardware';

interface AdminControlsProps {
  hardware: Hardware;
  onAction: (action: string, hardware: Hardware) => void;
}

export const AdminControls: React.FC<AdminControlsProps> = ({ hardware, onAction }) => (
  <div className="admin-controls">
    <button onClick={() => onAction('force_release', hardware)}>Force Release</button>
    <button onClick={() => onAction('maintenance', hardware)}>Maintenance</button>
  </div>
);

export default AdminControls;
