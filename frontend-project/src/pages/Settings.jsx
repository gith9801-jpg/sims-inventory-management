import { useState, useEffect } from 'react';
import { 
  Moon, Sun, Globe, Bell, Mail, AlertTriangle, 
  ShoppingBag, Database, Save, Check, RefreshCw, Volume2, VolumeX
} from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import { useLanguage } from '../context/LanguageContext';

export default function Settings() {
  const { darkMode, toggleDarkMode } = useTheme();
  const { language, setLanguage, t } = useLanguage();
  const [saving, setSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [notifications, setNotifications] = useState({
    emailNotifications: true,
    lowStockAlerts: true,
    saleAlerts: true,
    soundAlerts: false
  });
  const [systemSettings, setSystemSettings] = useState({
    currency: 'RWF',
    dateFormat: 'DD/MM/YYYY'
  });

  useEffect(() => {
    loadSettings();
  }, []);

  const loadSettings = () => {
    const savedNotifications = localStorage.getItem('notifications');
    const savedSystem = localStorage.getItem('systemSettings');
    
    if (savedNotifications) {
      setNotifications(JSON.parse(savedNotifications));
    }
    if (savedSystem) {
      setSystemSettings(JSON.parse(savedSystem));
    }
  };

  const handleSaveSettings = async () => {
    setSaving(true);
    
    localStorage.setItem('notifications', JSON.stringify(notifications));
    localStorage.setItem('systemSettings', JSON.stringify(systemSettings));
    
    setTimeout(() => {
      setSaving(false);
      setSaveSuccess(true);
      setTimeout(() => setSaveSuccess(false), 3000);
    }, 500);
  };

  const handleLanguageChange = (lang) => {
    setLanguage(lang);
  };

  const handleNotificationChange = (key) => {
    setNotifications(prev => ({ ...prev, [key]: !prev[key] }));
  };

  const handleSystemChange = (key, value) => {
    setSystemSettings(prev => ({ ...prev, [key]: value }));
  };

  console.log('Current darkMode in Settings:', darkMode);

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-800 dark:text-white">
            {language === 'kin' ? 'Igenamiterere' : 'Settings'}
          </h1>
          <p className="text-gray-600 dark:text-gray-400 mt-1">
            {language === 'kin' 
              ? 'Hindura ibyifuzo byawe' 
              : 'Manage your application preferences'}
          </p>
        </div>
        <button
          onClick={handleSaveSettings}
          disabled={saving}
          className="flex items-center gap-2 px-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 transition-colors disabled:opacity-50"
        >
          {saving ? (
            <RefreshCw className="w-4 h-4 animate-spin" />
          ) : (
            <Save className="w-4 h-4" />
          )}
          {saving ? (language === 'kin' ? 'Irabika...' : 'Saving...') : (language === 'kin' ? 'Bika' : 'Save Changes')}
        </button>
      </div>

      {/* Success Message */}
      {saveSuccess && (
        <div className="bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 text-green-700 dark:text-green-400 px-4 py-3 rounded-lg flex items-center gap-2">
          <Check className="w-5 h-5" />
          {language === 'kin' 
            ? 'Igenamiterere ryabikiwe neza!' 
            : 'Settings saved successfully!'}
        </div>
      )}

      {/* Appearance Settings - Dark Mode Toggle */}
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-md overflow-hidden">
        <div className="p-6 border-b dark:border-gray-700">
          <div className="flex items-center gap-3">
            {darkMode ? <Moon className="w-6 h-6 text-indigo-500" /> : <Sun className="w-6 h-6 text-yellow-500" />}
            <h2 className="text-xl font-semibold text-gray-800 dark:text-white">
              {language === 'kin' ? 'Igara' : 'Appearance'}
            </h2>
          </div>
        </div>
        <div className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="font-medium text-gray-800 dark:text-white">
                {language === 'kin' ? 'Ijoro (Dark Mode)' : 'Dark Mode'}
              </p>
              <p className="text-sm text-gray-500 dark:text-gray-400">
                {darkMode 
                  ? (language === 'kin' ? 'Ubu uri kuri joro' : 'Currently in dark mode')
                  : (language === 'kin' ? 'Ubu uri kumunyu' : 'Currently in light mode')}
              </p>
            </div>
            <button
              onClick={toggleDarkMode}
              className="w-14 h-8 flex items-center bg-gray-300 dark:bg-gray-600 rounded-full p-1 transition-colors duration-300"
            >
              <div
                className={`bg-white w-6 h-6 rounded-full shadow-md transform transition-transform duration-300 ${
                  darkMode ? 'translate-x-6' : 'translate-x-0'
                }`}
              />
            </button>
          </div>
          
          {/* Preview boxes */}
          <div className="mt-6 grid grid-cols-2 gap-4">
            <div className={`p-4 rounded-lg ${!darkMode ? 'bg-gray-100 border border-gray-300' : 'bg-gray-700 border border-gray-600'}`}>
              <p className="text-sm font-medium mb-2">Light Mode Preview</p>
              <div className="bg-white p-2 rounded text-xs text-black">Content</div>
            </div>
            <div className={`p-4 rounded-lg ${darkMode ? 'bg-gray-800 border border-gray-600' : 'bg-gray-200 border border-gray-300'}`}>
              <p className="text-sm font-medium mb-2">Dark Mode Preview</p>
              <div className="bg-gray-700 p-2 rounded text-xs text-white">Content</div>
            </div>
          </div>
        </div>
      </div>

      {/* Language Settings */}
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-md overflow-hidden">
        <div className="p-6 border-b dark:border-gray-700">
          <div className="flex items-center gap-3">
            <Globe className="w-6 h-6 text-blue-500" />
            <h2 className="text-xl font-semibold text-gray-800 dark:text-white">
              {language === 'kin' ? 'Ururimi' : 'Language'}
            </h2>
          </div>
        </div>
        <div className="p-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <button
              onClick={() => handleLanguageChange('en')}
              className={`p-4 border-2 rounded-lg text-center transition-all ${
                language === 'en' 
                  ? 'border-green-500 bg-green-50 dark:bg-green-900/20' 
                  : 'border-gray-200 dark:border-gray-700 hover:border-green-300'
              }`}
            >
              <span className="text-2xl mb-2 block">🇬🇧</span>
              <p className="font-medium text-gray-800 dark:text-white">English</p>
              {language === 'en' && <Check className="w-4 h-4 text-green-500 mx-auto mt-2" />}
            </button>
            <button
              onClick={() => handleLanguageChange('kin')}
              className={`p-4 border-2 rounded-lg text-center transition-all ${
                language === 'kin' 
                  ? 'border-green-500 bg-green-50 dark:bg-green-900/20' 
                  : 'border-gray-200 dark:border-gray-700 hover:border-green-300'
              }`}
            >
              <span className="text-2xl mb-2 block">🇷🇼</span>
              <p className="font-medium text-gray-800 dark:text-white">Kinyarwanda</p>
              {language === 'kin' && <Check className="w-4 h-4 text-green-500 mx-auto mt-2" />}
            </button>
          </div>
        </div>
      </div>

      {/* Notification Settings */}
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-md overflow-hidden">
        <div className="p-6 border-b dark:border-gray-700">
          <div className="flex items-center gap-3">
            <Bell className="w-6 h-6 text-purple-500" />
            <h2 className="text-xl font-semibold text-gray-800 dark:text-white">
              {language === 'kin' ? 'Imenyesha' : 'Notifications'}
            </h2>
          </div>
        </div>
        <div className="p-6 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="font-medium text-gray-800 dark:text-white flex items-center gap-2">
                <Mail className="w-4 h-4" />
                {language === 'kin' ? 'Ibaruwa' : 'Email Notifications'}
              </p>
            </div>
            <button
              onClick={() => handleNotificationChange('emailNotifications')}
              className="w-12 h-6 flex items-center bg-gray-300 dark:bg-gray-600 rounded-full p-1 transition-colors duration-300"
            >
              <div className={`bg-white w-4 h-4 rounded-full shadow-md transform transition-transform duration-300 ${notifications.emailNotifications ? 'translate-x-6' : 'translate-x-0'}`} />
            </button>
          </div>

          <div className="flex items-center justify-between">
            <div>
              <p className="font-medium text-gray-800 dark:text-white flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-yellow-500" />
                {language === 'kin' ? 'Ibicuruzwa Bike' : 'Low Stock Alerts'}
              </p>
            </div>
            <button
              onClick={() => handleNotificationChange('lowStockAlerts')}
              className="w-12 h-6 flex items-center bg-gray-300 dark:bg-gray-600 rounded-full p-1 transition-colors duration-300"
            >
              <div className={`bg-white w-4 h-4 rounded-full shadow-md transform transition-transform duration-300 ${notifications.lowStockAlerts ? 'translate-x-6' : 'translate-x-0'}`} />
            </button>
          </div>

          <div className="flex items-center justify-between">
            <div>
              <p className="font-medium text-gray-800 dark:text-white flex items-center gap-2">
                <ShoppingBag className="w-4 h-4 text-blue-500" />
                {language === 'kin' ? 'Igurishwa' : 'Sale Notifications'}
              </p>
            </div>
            <button
              onClick={() => handleNotificationChange('saleAlerts')}
              className="w-12 h-6 flex items-center bg-gray-300 dark:bg-gray-600 rounded-full p-1 transition-colors duration-300"
            >
              <div className={`bg-white w-4 h-4 rounded-full shadow-md transform transition-transform duration-300 ${notifications.saleAlerts ? 'translate-x-6' : 'translate-x-0'}`} />
            </button>
          </div>

          <div className="flex items-center justify-between">
            <div>
              <p className="font-medium text-gray-800 dark:text-white flex items-center gap-2">
                {notifications.soundAlerts ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
                {language === 'kin' ? 'Amanota' : 'Sound Alerts'}
              </p>
            </div>
            <button
              onClick={() => handleNotificationChange('soundAlerts')}
              className="w-12 h-6 flex items-center bg-gray-300 dark:bg-gray-600 rounded-full p-1 transition-colors duration-300"
            >
              <div className={`bg-white w-4 h-4 rounded-full shadow-md transform transition-transform duration-300 ${notifications.soundAlerts ? 'translate-x-6' : 'translate-x-0'}`} />
            </button>
          </div>
        </div>
      </div>

      {/* System Settings */}
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-md overflow-hidden">
        <div className="p-6 border-b dark:border-gray-700">
          <div className="flex items-center gap-3">
            <Database className="w-6 h-6 text-orange-500" />
            <h2 className="text-xl font-semibold text-gray-800 dark:text-white">
              {language === 'kin' ? 'Sisitemu' : 'System Settings'}
            </h2>
          </div>
        </div>
        <div className="p-6 space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              {language === 'kin' ? 'Ifaranga' : 'Currency'}
            </label>
            <select
              value={systemSettings.currency}
              onChange={(e) => handleSystemChange('currency', e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 dark:bg-gray-700 dark:text-white"
            >
              <option value="RWF">Rwandan Franc (RWF)</option>
              <option value="USD">US Dollar (USD)</option>
              <option value="EUR">Euro (EUR)</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              {language === 'kin' ? 'Itariki' : 'Date Format'}
            </label>
            <select
              value={systemSettings.dateFormat}
              onChange={(e) => handleSystemChange('dateFormat', e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 dark:bg-gray-700 dark:text-white"
            >
              <option value="DD/MM/YYYY">DD/MM/YYYY</option>
              <option value="MM/DD/YYYY">MM/DD/YYYY</option>
              <option value="YYYY-MM-DD">YYYY-MM-DD</option>
            </select>
          </div>
        </div>
      </div>
    </div>
  );
}