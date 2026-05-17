import React, { createContext, useState, useContext, useEffect } from 'react';

const LanguageContext = createContext();

export const useLanguage = () => useContext(LanguageContext);

// Complete translations for the entire app
export const translations = {
  en: {
    // Navigation
    dashboard: 'Dashboard',
    spareParts: 'Spare Parts',
    stockIn: 'Stock In',
    stockOut: 'Stock Out',
    analytics: 'Analytics',
    reports: 'Reports',
    profile: 'Profile',
    settings: 'Settings',
    logout: 'Logout',
    
    // Dashboard
    totalProducts: 'Total Products',
    inventoryValue: 'Inventory Value',
    totalSales: 'Total Sales',
    totalProfit: 'Total Profit',
    recentActivity: 'Recent Activity',
    lowStockAlert: 'Low Stock Alert',
    welcomeBack: 'Welcome to Stock Inventory Management System',
    refreshData: 'Refresh Data',
    lastUpdated: 'Last updated',
    
    // Spare Parts
    sparePartsTitle: 'Spare Parts',
    sparePartsSubtitle: 'Manage your inventory items',
    addSparePart: 'Add Spare Part',
    editSparePart: 'Edit Spare Part',
    deleteSparePart: 'Delete Spare Part',
    name: 'Name',
    category: 'Category',
    quantity: 'Quantity',
    unitPrice: 'Unit Price',
    totalPrice: 'Total Price',
    description: 'Description',
    image: 'Image',
    actions: 'Actions',
    
    // Stock In
    stockInTitle: 'Stock In',
    stockInSubtitle: 'Record incoming stock',
    addStockIn: 'Add Stock In',
    selectSparePart: 'Select Spare Part',
    stockInQuantity: 'Stock In Quantity',
    date: 'Date',
    afterAdding: 'After adding',
    newQuantity: 'New Quantity',
    
    // Stock Out
    stockOutTitle: 'Stock Out',
    stockOutSubtitle: 'Record outgoing stock / sales',
    addStockOut: 'Add Stock Out',
    stockOutQuantity: 'Stock Out Quantity',
    sellingPrice: 'Selling Unit Price',
    totalAmount: 'Total Amount',
    processSale: 'Process Sale',
    insufficientStock: 'Insufficient stock',
    
    // Common
    save: 'Save',
    cancel: 'Cancel',
    delete: 'Delete',
    edit: 'Edit',
    add: 'Add',
    search: 'Search',
    refresh: 'Refresh',
    loading: 'Loading...',
    noData: 'No data found',
    submit: 'Submit',
    update: 'Update',
    create: 'Create',
    close: 'Close',
    confirm: 'Confirm',
    warning: 'Warning',
    success: 'Success',
    error: 'Error',
    
    // Settings
    settingsTitle: 'Settings',
    appearance: 'Appearance',
    darkMode: 'Dark Mode',
    lightMode: 'Light Mode',
    language: 'Language',
    selectLanguage: 'Select Language',
    english: 'English',
    kinyarwanda: 'Kinyarwanda',
    notifications: 'Notifications',
    emailNotifications: 'Email Notifications',
    lowStockNotifications: 'Low Stock Notifications',
    saleNotifications: 'Sale Notifications',
    systemSettings: 'System Settings',
    currency: 'Currency',
    dateFormat: 'Date Format',
    saveChanges: 'Save Changes',
    settingsSaved: 'Settings saved successfully',
    
    // Analytics
    analyticsTitle: 'Analytics Dashboard',
    analyticsSubtitle: 'Real-time insights and statistics',
    salesTrend: 'Sales Trend',
    topProducts: 'Top Selling Products',
    stockByCategory: 'Stock by Category',
    quickStats: 'Quick Statistics',
    totalUnits: 'Total Units in Stock',
    stockInPeriod: 'Stock In (Period)',
    stockOutPeriod: 'Stock Out (Period)',
    profitMargin: 'Profit Margin',
    averageSale: 'Average Sale Value',
    transactionCount: 'Transaction Count',
    
    // Reports
    reportsTitle: 'Reports',
    salesReport: 'Sales Report',
    stockMovement: 'Stock Movement',
    exportCSV: 'Export CSV',
    print: 'Print',
    daily: 'Daily',
    weekly: 'Weekly',
    monthly: 'Monthly',
    customRange: 'Custom Range',
    startDate: 'Start Date',
    endDate: 'End Date',
    apply: 'Apply',
    
    // Profile
    profileTitle: 'Profile',
    myProfile: 'My Profile',
    updateProfile: 'Update Profile',
    changePassword: 'Change Password',
    currentPassword: 'Current Password',
    newPassword: 'New Password',
    confirmPassword: 'Confirm Password',
    username: 'Username',
    email: 'Email',
    fullName: 'Full Name',
    role: 'Role',
    
    // Notifications
    notificationTitle: 'Notifications',
    markAllRead: 'Mark all as read',
    noNotifications: 'No notifications',
    stockAlert: 'Stock Alert',
    saleComplete: 'Sale Complete',
    stockAdded: 'Stock Added'
  },
  kin: {
    // Navigation
    dashboard: 'Akarorero',
    spareParts: 'Ibice Byambukwa',
    stockIn: 'Ibyinjijwe',
    stockOut: 'Ibyasohotse',
    analytics: 'Isezerano',
    reports: 'Raporo',
    profile: 'Ibyawe',
    settings: 'Igenamiterere',
    logout: 'Sohoka',
    
    // Dashboard
    totalProducts: 'Ibicuruzwa Byose',
    inventoryValue: 'Agaciro k',
    totalSales: 'Igurishwa Ryose',
    totalProfit: 'Inyungu Zose',
    recentActivity: 'Ibyakozwe Vuba',
    lowStockAlert: 'Ibicuruzwa Bike',
    welcomeBack: 'Murakaza neza muri Stock Inventory Management System',
    refreshData: 'Vugurura',
    lastUpdated: 'Iheruka gusohora',
    
    // Spare Parts
    sparePartsTitle: 'Ibice Byambukwa',
    sparePartsSubtitle: 'Komeza ibicuruzwa byawe',
    addSparePart: 'Ongeraho Igice',
    editSparePart: 'Hindura Igice',
    deleteSparePart: 'Siba Igice',
    name: 'Izina',
    category: 'Icyiciro',
    quantity: 'Ingano',
    unitPrice: 'Igiciro kimwe',
    totalPrice: 'Igiciro cyose',
    description: 'Ibisobanuro',
    image: 'Ifoto',
    actions: 'Ibikorwa',
    
    // Stock In
    stockInTitle: 'Ibyinjijwe',
    stockInSubtitle: 'Andika ibicuruzwa binjira',
    addStockIn: 'Ongeraho Ibyinjijwe',
    selectSparePart: 'Hitamo Igice',
    stockInQuantity: 'Ingano Yinjije',
    date: 'Itariki',
    afterAdding: 'Nyuma yo kongeraho',
    newQuantity: 'Ingano nshya',
    
    // Stock Out
    stockOutTitle: 'Ibyasohotse',
    stockOutSubtitle: 'Andika ibicuruzwa bisohoka / igurishwa',
    addStockOut: 'Ongeraho Ibyasohotse',
    stockOutQuantity: 'Ingano Yasohotse',
    sellingPrice: 'Igiciro cyo kugurisha',
    totalAmount: 'Igiciro cyose',
    processSale: 'Kora Igurishwa',
    insufficientStock: 'Ibicuruzwa birakenewe',
    
    // Common
    save: 'Bika',
    cancel: 'Hagarika',
    delete: 'Siba',
    edit: 'Hindura',
    add: 'Ongeraho',
    search: 'Shakisha',
    refresh: 'Vugurura',
    loading: 'Iragenda...',
    noData: 'Nta makuru yabonetse',
    submit: 'Ohereza',
    update: 'Hindura',
    create: 'Kora',
    close: 'Funza',
    confirm: 'Emeza',
    warning: 'Iburira',
    success: 'Byakunze',
    error: 'Ikosa',
    
    // Settings
    settingsTitle: 'Igenamiterere',
    appearance: 'Igara',
    darkMode: 'Ijoro',
    lightMode: 'Umunyu',
    language: 'Ururimi',
    selectLanguage: 'Hitamo Ururimi',
    english: 'Icyongereza',
    kinyarwanda: 'Ikinyarwanda',
    notifications: 'Imenyesha',
    emailNotifications: 'Ibaruwa',
    lowStockNotifications: 'Ibicuruzwa Bike',
    saleNotifications: 'Igurishwa',
    systemSettings: 'Sisitemu',
    currency: 'Ifaranga',
    dateFormat: 'Imiterere y\'itariki',
    saveChanges: 'Bika Ibyahinduwe',
    settingsSaved: 'Igenamiterere ryabikiwe neza',
    
    // Analytics
    analyticsTitle: 'Isezerano',
    analyticsSubtitle: 'Ibisobanuro by\'ukuri',
    salesTrend: 'Imigenderere y\'Igurishwa',
    topProducts: 'Ibicuruzwa Bikunzwe',
    stockByCategory: 'Ibicuruzwa mu Byiciro',
    quickStats: 'Ibarura ryihuse',
    totalUnits: 'Ibicuruzwa byose',
    stockInPeriod: 'Ibyinjijwe',
    stockOutPeriod: 'Ibyasohotse',
    profitMargin: 'Inyungu',
    averageSale: 'Igurishwa risanzwe',
    transactionCount: 'Inshuro',
    
    // Reports
    reportsTitle: 'Raporo',
    salesReport: 'Raporo y\'Igurishwa',
    stockMovement: 'Imigendekere y\'Ibicuruzwa',
    exportCSV: 'Sohora CSV',
    print: 'Capa',
    daily: 'Buri munsi',
    weekly: 'Buri cyumweru',
    monthly: 'Buri kwezi',
    customRange: 'Igihe cyihariye',
    startDate: 'Itariki itangira',
    endDate: 'Itariki isohoka',
    apply: 'Koresha',
    
    // Profile
    profileTitle: 'Ibyawe',
    myProfile: 'Ibyanjye',
    updateProfile: 'Hindura Ibyanjye',
    changePassword: 'Hindura ijambo rya banga',
    currentPassword: 'Ijambo rya banga ry\'ubu',
    newPassword: 'Ijambo rya banga rishya',
    confirmPassword: 'Emeza ijambo rya banga',
    username: 'Izina ry\'ukoresha',
    email: 'Imeri',
    fullName: 'Izina ryuzuye',
    role: 'Uruhushya',
    
    // Notifications
    notificationTitle: 'Imenyesha',
    markAllRead: 'Soma byose',
    noNotifications: 'Nta menyesha',
    stockAlert: 'Iburira ry\'Ibicuruzwa',
    saleComplete: 'Igurishwa Ryarangije',
    stockAdded: 'Ibicuruzwa Byongewe'
  }
};

export const LanguageProvider = ({ children }) => {
  const [language, setLanguage] = useState(() => {
    return localStorage.getItem('language') || 'en';
  });

  useEffect(() => {
    localStorage.setItem('language', language);
  }, [language]);

  const t = (key) => {
    if (language === 'kin' && translations.kin[key]) {
      return translations.kin[key];
    }
    return translations.en[key] || key;
  };

  return (
    <LanguageContext.Provider value={{ language, setLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
};