export default function DashboardCard({ title, value, subtitle, icon: Icon, color }) {
  const colorConfig = {
    green: {
      borderColor: 'border-l-[#1a5c3e]',
      bgColor: 'bg-[#1a5c3e]/10'
    },
    yellow: {
      borderColor: 'border-l-[#eab308]',
      bgColor: 'bg-[#eab308]/10'
    },
    black: {
      borderColor: 'border-l-black',
      bgColor: 'bg-gray-100'
    }
  };
  
  const config = colorConfig[color] || colorConfig.yellow;
  
  return (
    <div className={`bg-white dark:bg-gray-800 rounded-lg shadow-md overflow-hidden hover:shadow-lg transition-shadow duration-300 border-l-4 ${config.borderColor} dark:border-l-4`}>
      <div className="p-4 sm:p-6">
        <div className="flex items-center justify-between">
          <div className="flex-1">
            <p className="text-gray-500 dark:text-gray-400 text-sm font-medium">Total {title}</p>
            <p className="text-gray-800 dark:text-white text-2xl sm:text-3xl font-bold mt-1 break-words">
              {value}
            </p>
            {subtitle && (
              <p className="text-gray-400 dark:text-gray-500 text-xs mt-1 hidden sm:block">{subtitle}</p>
            )}
          </div>
          <div className={`rounded-full p-2 sm:p-3 flex-shrink-0 ml-2 ${config.bgColor}`}>
            <Icon className="w-5 h-5 sm:w-6 sm:h-6 text-gray-700 dark:text-gray-300" />
          </div>
        </div>
      </div>
      <div className="px-4 sm:px-6 py-2 sm:py-3 bg-gray-50 dark:bg-gray-900">
        <p className="text-xs text-gray-500 dark:text-gray-400">Updated in real-time</p>
      </div>
    </div>
  );
}