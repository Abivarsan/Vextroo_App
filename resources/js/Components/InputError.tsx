import { HTMLAttributes } from 'react';

export default function InputError({
    message,
    className = '',
    ...props
}: HTMLAttributes<HTMLParagraphElement> & { message?: string }) {
    return message ? (
        <p
            {...props}
            className={'text-xs font-semibold text-[#DF0A14] mt-1 ' + className}
        >
            {message}
        </p>
    ) : null;
}
