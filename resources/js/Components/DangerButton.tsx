import { ButtonHTMLAttributes } from 'react';

export default function DangerButton({
    className = '',
    disabled,
    children,
    ...props
}: ButtonHTMLAttributes<HTMLButtonElement>) {
    return (
        <button
            {...props}
            className={
                `inline-flex items-center justify-center rounded-lg border border-transparent bg-[#DF0A14] px-4 py-2 text-xs font-bold uppercase tracking-wider text-[#FFFFFF] shadow-sm transition duration-150 ease-in-out hover:bg-[#B80810] focus:outline-none focus:ring-2 focus:ring-[#DF0A14] focus:ring-offset-2 focus:ring-offset-white active:bg-[#9B070E] ${
                    disabled && 'opacity-30 cursor-not-allowed'
                } ` + className
            }
            disabled={disabled}
        >
            {children}
        </button>
    );
}
