import { InputHTMLAttributes } from 'react';

export default function Checkbox({
    className = '',
    ...props
}: InputHTMLAttributes<HTMLInputElement>) {
    return (
        <input
            {...props}
            type="checkbox"
            className={
                'rounded border-[#383838] bg-[#1F1F1F] text-[#DF0A14] shadow-sm focus:ring-[#DF0A14] focus:ring-offset-[#161616] ' +
                className
            }
        />
    );
}
