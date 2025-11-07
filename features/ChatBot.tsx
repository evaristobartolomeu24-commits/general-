
import React, { useState, useRef, useEffect, useCallback } from 'react';
import { Chat } from '@google/genai';
import { ChatMessage } from '../types';
import LoadingSpinner from '../components/LoadingSpinner';
import * as geminiService from '../services/geminiService';

const ChatBot: React.FC = () => {
    const [chat, setChat] = useState<Chat | null>(null);
    const [history, setHistory] = useState<ChatMessage[]>([]);
    const [userInput, setUserInput] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const chatContainerRef = useRef<HTMLDivElement>(null);

    const initializeChat = useCallback(() => {
        const systemInstruction = "You are a helpful AI assistant for marketing professionals in the fashion and cosmetics industry. Be creative, concise, and inspiring.";
        const newChat = geminiService.getChat(systemInstruction);
        setChat(newChat);
        setHistory([]);
    }, []);

    useEffect(() => {
        initializeChat();
    }, [initializeChat]);

    useEffect(() => {
        if (chatContainerRef.current) {
            chatContainerRef.current.scrollTop = chatContainerRef.current.scrollHeight;
        }
    }, [history]);

    const handleSendMessage = async () => {
        if (!userInput.trim() || isLoading || !chat) return;

        const newUserMessage: ChatMessage = { sender: 'user', text: userInput };
        setHistory(prev => [...prev, newUserMessage]);
        setUserInput('');
        setIsLoading(true);
        
        try {
            const response = await chat.sendMessage({ message: userInput });
            const modelMessage: ChatMessage = { sender: 'model', text: response.text };
            setHistory(prev => [...prev, modelMessage]);
        } catch (error) {
            console.error("Chat error:", error);
            const errorMessage: ChatMessage = { sender: 'model', text: "Sorry, I encountered an error. Please try again." };
            setHistory(prev => [...prev, errorMessage]);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="bg-gray-800 rounded-lg p-4 sm:p-6 flex flex-col h-[75vh]">
            <div className="flex justify-between items-center mb-4 pb-4 border-b border-gray-700">
                <h2 className="text-2xl font-bold">AI Chat Assistant</h2>
                 <button onClick={initializeChat} className="text-gray-400 hover:text-white transition-colors p-2 rounded-full">
                    <ion-icon name="refresh-outline" class="text-2xl"></ion-icon>
                </button>
            </div>
            
            <div ref={chatContainerRef} className="flex-grow overflow-y-auto pr-2 space-y-4">
                {history.map((msg, index) => (
                    <div key={index} className={`flex items-end gap-2 ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
                       {msg.sender === 'model' && <div className="w-8 h-8 rounded-full bg-gradient-to-br from-indigo-500 to-blue-600 flex-shrink-0"></div>}
                        <div className={`max-w-xs md:max-w-md lg:max-w-lg px-4 py-2 rounded-lg ${msg.sender === 'user' ? 'bg-indigo-600 text-white rounded-br-none' : 'bg-gray-700 text-gray-200 rounded-bl-none'}`}>
                            <p className="text-sm break-words">{msg.text}</p>
                        </div>
                    </div>
                ))}
                {isLoading && (
                     <div className="flex items-end gap-2 justify-start">
                        <div className="w-8 h-8 rounded-full bg-gradient-to-br from-indigo-500 to-blue-600 flex-shrink-0"></div>
                        <div className="max-w-xs md:max-w-md lg:max-w-lg px-4 py-2 rounded-lg bg-gray-700 text-gray-200 rounded-bl-none">
                            <LoadingSpinner/>
                        </div>
                    </div>
                )}
            </div>

            <div className="mt-4 pt-4 border-t border-gray-700">
                <div className="flex items-center bg-gray-900 rounded-lg">
                    <input
                        type="text"
                        value={userInput}
                        onChange={(e) => setUserInput(e.target.value)}
                        onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()}
                        placeholder="Ask me anything about marketing..."
                        className="flex-grow bg-transparent text-white px-4 py-3 focus:outline-none"
                        disabled={isLoading}
                    />
                    <button
                        onClick={handleSendMessage}
                        disabled={isLoading || !userInput.trim()}
                        className="p-3 text-indigo-400 hover:text-indigo-300 disabled:text-gray-600 disabled:cursor-not-allowed transition-colors"
                    >
                        <ion-icon name="send" class="text-2xl"></ion-icon>
                    </button>
                </div>
            </div>
        </div>
    );
};

export default ChatBot;
