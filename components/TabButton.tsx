
import React from 'react';

interface TabButtonProps {
    icon: string;
    label: string;
    isActive: boolean;
    onClick: () => void;
}

const TabButton: React.FC<TabButtonProps> = ({ icon, label, isActive, onClick }) => {
    return (
        <button
            onClick={onClick}
            className={`w-full flex items-center space-x-3 px-4 py-3 rounded-lg text-left transition-colors duration-200 ${
                isActive
                    ? 'bg-indigo-500 text-white shadow-lg'
                    : 'text-gray-300 hover:bg-gray-700 hover:text-white'
            }`}
        >
            <ion-icon name={icon} class="text-2xl"></ion-icon>
            <span className="font-semibold">{label}</span>
        </button>
    );
};

export default TabButton;
