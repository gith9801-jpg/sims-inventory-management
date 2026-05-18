import { Link } from 'react-router-dom';
import { PackageX } from 'lucide-react';

export default function NotFound() {
  return (
    <div className="flex flex-col items-center justify-center min-h-[60vh]">
      <PackageX className="w-24 h-24 text-gray-400 dark:text-gray-500 mb-4" />
      <h1 className="text-4xl font-bold text-gray-800 dark:text-white mb-2">404</h1>
      <p className="text-gray-600 dark:text-gray-400 mb-6">Page not found</p>
      <Link to="/" className="bg-green-500 text-white px-6 py-2 rounded-lg hover:bg-green-600 transition-colors">
        Go to Dashboard
      </Link>
    </div>
  );
}