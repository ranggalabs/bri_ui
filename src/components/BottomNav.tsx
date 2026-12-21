import React from 'react';
import { motion } from 'framer-motion';
import { FileText, Home, Mail, QrCode, User } from 'lucide-react';
import { useBrimo } from '../context/BrimoContext';
import { BottomTab } from '../types/brimo';

export const BottomNav: React.FC = () => {
  const { activeTab, setActiveTab, language } = useBrimo();

  const items: Array<{ id: BottomTab; label: string; icon: React.ReactNode }> = [
    {
      id: 'home',
      label: language === 'id' ? 'Home' : 'Home',
      icon: <Home className="w-5 h-5" />,
    },
    {
      id: 'mutasi',
      label: language === 'id' ? 'Mutasi' : 'History',
      icon: <FileText className="w-5 h-5" />,
    },
    {
      id: 'qris',
      label: 'QRIS',
      icon: <QrCode className="w-6 h-6" />,
    },
    {
      id: 'aktivitas',
      label: language === 'id' ? 'Aktivitas' : 'Activity',
      icon: <Mail className="w-5 h-5" />,
    },
    {
      id: 'akun',
      label: language === 'id' ? 'Akun' : 'Account',
      icon: <User className="w-5 h-5" />,
    },
  ];

  return (
    <nav className="bg-white border-t border-[#EAECF0] bri-shadow-nav px-2 pt-1.5 pb-2.5 sm:pb-3 shrink-0 relative z-30">
      <div className="grid grid-cols-5 items-end">
        {items.map((item) => {
          const isActive = activeTab === item.id;

          if (item.id === 'qris') {
            return (
              <div key={item.id} className="flex flex-col items-center -mt-6">
                <motion.button
                  whileTap={{ scale: 0.9 }}
                  type="button"
                  onClick={() => setActiveTab('qris')}
                  aria-label="QRIS"
                  className="w-13.5 h-13.5 rounded-full bri-qris-fab text-white flex items-center justify-center relative"
                >
                  <QrCode className="w-6.5 h-6.5" strokeWidth={2.2} />
                </motion.button>
                <span
                  className={`text-[10.5px] font-bold mt-1 ${
                    isActive ? 'text-[#00529C]' : 'text-[#667085]'
                  }`}
                >
                  QRIS
                </span>
              </div>
            );
          }

          return (
            <motion.button
              key={item.id}
              whileTap={{ scale: 0.9 }}
              type="button"
              onClick={() => setActiveTab(item.id)}
              className="flex flex-col items-center justify-center py-0.5 gap-1 relative"
            >
              <div
                className={`transition-colors ${
                  isActive ? 'text-[#00529C]' : 'text-[#98A2B3]'
                }`}
              >
                {item.icon}
              </div>
              <span
                className={`text-[10.5px] leading-none transition-colors ${
                  isActive ? 'font-bold text-[#00529C]' : 'font-medium text-[#667085]'
                }`}
              >
                {item.label}
              </span>
              {isActive && (
                <motion.div
                  layoutId="brimo-nav-dot"
                  className="w-1 h-1 rounded-full bg-[#F37021] absolute -bottom-1.5"
                />
              )}
            </motion.button>
          );
        })}
      </div>
    </nav>
  );
};
