import { Loader2 } from 'lucide-react';

export default function Loader() {
  return (
    <div className="flex justify-center items-center py-12">
      <Loader2 className="w-8 h-8 text-green-500 animate-spin" />
    </div>
  );
}