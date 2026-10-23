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
                `inline-flex items-center justify-center rounded-lg border border-[#D1D1D1] bg-[#FFFFFF] px-4 py-2.5 text-xs font-bold uppercase tracking-wider text-[#161616] shadow-sm transition-all duration-150 ease-in-out hover:bg-[#F5F5F5] hover:border-[#BDBDBD] focus:outline-none focus:ring-2 focus:ring-[#DF0A14] focus:ring-offset-2 focus:ring-offset-white active:scale-[0.98] disabled:opacity-40 disabled:active:scale-100 ${
                    disabled && 'opacity-30 cursor-not-allowed'
                } ` + className
            }
            disabled={disabled}
        >
            {children}
        </button>
    );
}
