import {
    forwardRef,
    InputHTMLAttributes,
    useEffect,
    useImperativeHandle,
    useRef,
} from 'react';

export default forwardRef(function TextInput(
    {
        type = 'text',
        className = '',
        isFocused = false,
        ...props
    }: InputHTMLAttributes<HTMLInputElement> & { isFocused?: boolean },
    ref,
) {
    const localRef = useRef<HTMLInputElement>(null);

    useImperativeHandle(ref, () => ({
        focus: () => localRef.current?.focus(),
    }));

    useEffect(() => {
        if (isFocused) {
            localRef.current?.focus();
        }
    }, [isFocused]);

    return (
        <input
            {...props}
            type={type}
            className={
                'rounded-lg border-[#383838] bg-[#1F1F1F] text-[#FFFFFF] shadow-sm placeholder-neutral-500 transition-all duration-150 focus:border-[#DF0A14] focus:ring-2 focus:ring-[#DF0A14]/30 min-h-[42px] ' +
                className
            }
            ref={localRef}
        />
    );
});
