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
                'rounded border-[#D1D1D1] bg-[#FFFFFF] text-[#161616] shadow-sm focus:ring-[#161616] focus:ring-offset-white ' +
                className
            }
        />
    );
}
