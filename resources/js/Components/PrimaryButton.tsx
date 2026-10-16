import { ButtonHTMLAttributes } from 'react';

export default function PrimaryButton({
    className = '',
    disabled,
    children,
    ...props
}: ButtonHTMLAttributes<HTMLButtonElement>) {
    return (
        <button
            {...props}
            className={
                `inline-flex items-center justify-center rounded-lg border border-transparent bg-[#DF0A14] px-4 py-2.5 text-xs font-bold uppercase tracking-wider text-[#FFFFFF] shadow-md shadow-[#DF0A14]/15 transition-all duration-150 ease-in-out hover:bg-[#B80810] hover:shadow-lg hover:shadow-[#DF0A14]/25 focus:outline-none focus:ring-2 focus:ring-[#DF0A14] focus:ring-offset-2 focus:ring-offset-[#161616] active:scale-[0.98] active:bg-[#9B070E] ${
                    disabled && 'opacity-30 cursor-not-allowed active:scale-100'
                } ` + className
            }
            disabled={disabled}
        >
            {children}
        </button>
    );
}
