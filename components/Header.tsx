
import React from 'react';

const Header: React.FC = () => {
    return (
        <header className="bg-gray-800 shadow-md">
            <div className="container mx-auto px-4 py-6 text-center">
                <h1 className="text-3xl md:text-4xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 to-blue-500">
                    Stylo Studio AI
                </h1>
                <p className="text-gray-400 mt-2">Your AI-Powered Creative Partner for Fashion & Cosmetics Marketing</p>
            </div>
        </header>
    );
};

export default Header;
