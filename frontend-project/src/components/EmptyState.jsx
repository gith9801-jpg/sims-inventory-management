import { PackageOpen } from 'lucide-react';

export default function EmptyState({ message }) {
  return (
    <div className="text-center py-12">
      <PackageOpen className="w-16 h-16 text-gray-400 mx-auto mb-4" />
      <p className="text-gray-500 text-lg">{message || 'No data found'}</p>
    </div>
  );
}