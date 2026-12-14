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
                'rounded-lg border-[#D1D1D1] bg-[#FFFFFF] text-[#161616] text-base sm:text-sm shadow-sm placeholder-[#8A8A8A] transition-all duration-150 focus:border-[#161616] focus:ring-2 focus:ring-[#161616]/15 min-h-[44px] sm:min-h-[42px] ' +
                className
            }
            ref={localRef}
        />
    );
});
