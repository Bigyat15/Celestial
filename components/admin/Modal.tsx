"use client";

import React from 'react';
import { AlertCircle, CheckCircle2, X, Info } from "lucide-react";

interface ModalProps {
    isOpen: boolean;
    onClose: () => void;
    onConfirm?: () => void;
    title: string;
    message: string;
    type: "confirm" | "success" | "error" | "info";
}

const Modal: React.FC<ModalProps> = ({ isOpen, onClose, onConfirm, title, message, type }) => {
    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div
                className="absolute inset-0 bg-black/60 backdrop-blur-sm transition-opacity"
                onClick={onClose}
            ></div>
            <div className="relative bg-white rounded-[32px] shadow-2xl w-full max-w-sm overflow-hidden transform transition-all animate-in fade-in zoom-in duration-300 border border-gray-100">
                <div className="p-8">
                    <div className="flex justify-center mb-6">
                        <div className={`w-16 h-16 rounded-full flex items-center justify-center ${type === "confirm" ? "bg-amber-50 text-amber-500" :
                            type === "success" ? "bg-emerald-50 text-emerald-500" :
                                type === "error" ? "bg-rose-50 text-rose-500" :
                                    "bg-blue-50 text-blue-500"
                            } shadow-inner animate-pulse`}>
                            {type === "confirm" && <AlertCircle size={32} />}
                            {type === "success" && <CheckCircle2 size={32} />}
                            {type === "error" && <X size={32} />}
                            {type === "info" && <Info size={32} />}
                        </div>
                    </div>

                    <div className="text-center space-y-2">
                        <h3 className="text-2xl font-bold text-gray-900 font-serif leading-tight">{title}</h3>
                        <p className="text-sm text-gray-500 leading-relaxed font-medium px-4">
                            {message}
                        </p>
                    </div>

                    <div className="mt-8 flex flex-col gap-2">
                        {type === "confirm" ? (
                            <>
                                <button
                                    onClick={onConfirm}
                                    className="w-full py-4 bg-[#1a1a1a] text-white rounded-2xl text-xs font-bold uppercase tracking-widest hover:bg-black transition-all shadow-lg shadow-black/20 transform hover:scale-[1.02] active:scale-[0.98]"
                                >
                                    Confirm Action
                                </button>
                                <button
                                    onClick={onClose}
                                    className="w-full py-4 bg-gray-50 text-gray-500 rounded-2xl text-xs font-bold uppercase tracking-widest hover:bg-gray-100 transition-all border border-gray-100"
                                >
                                    Cancel
                                </button>
                            </>
                        ) : (
                            <button
                                onClick={onClose}
                                className="w-full py-4 bg-stone-600 text-white rounded-2xl text-xs font-bold uppercase tracking-widest hover:bg-stone-700 transition-all shadow-lg"
                            >
                                Close
                            </button>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Modal;
