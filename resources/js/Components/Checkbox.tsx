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
                'rounded border-[#D1D1D1] bg-[#FFFFFF] text-[#DF0A14] shadow-sm focus:ring-[#DF0A14] focus:ring-offset-white ' +
                className
            }
        />
    );
}
