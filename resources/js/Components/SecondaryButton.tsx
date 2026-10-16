import { ButtonHTMLAttributes } from 'react';

export default function SecondaryButton({
    type = 'button',
    className = '',
    disabled,
    children,
    ...props
}: ButtonHTMLAttributes<HTMLButtonElement>) {
    return (
        <button
            {...props}
            type={type}
            className={
                `inline-flex items-center justify-center rounded-lg border border-[#3E3E3E] bg-[#242424] px-4 py-2.5 text-xs font-bold uppercase tracking-wider text-[#FFFFFF] shadow-sm transition-all duration-150 ease-in-out hover:bg-[#2E2E2E] hover:border-[#4E4E4E] focus:outline-none focus:ring-2 focus:ring-[#DF0A14] focus:ring-offset-2 focus:ring-offset-[#161616] active:scale-[0.98] disabled:opacity-30 disabled:active:scale-100 ${
                    disabled && 'opacity-30 cursor-not-allowed'
                } ` + className
            }
            disabled={disabled}
        >
            {children}
        </button>
    );
}
