import Checkbox from '@/Components/Checkbox';
import InputError from '@/Components/InputError';
import TextInput from '@/Components/TextInput';
import GuestLayout from '@/Layouts/GuestLayout';
import { Head, Link, router, useForm } from '@inertiajs/react';
import { Eye, EyeOff } from 'lucide-react';
import { FormEventHandler, useState } from 'react';

export default function Login({
    status,
    canResetPassword,
}: {
    status?: string;
    canResetPassword: boolean;
}) {
    const [showPassword, setShowPassword] = useState(false);

    const { data, setData, reset, processing, errors } = useForm({
        email: '',
        password: '',
        remember: false as boolean,
    });

    const submit: FormEventHandler = (e) => {
        e.preventDefault();

        // Guard against browser password managers autofilling DOM without React synthetic onChange
        const emailEl = document.getElementById('email') as HTMLInputElement | null;
        const passwordEl = document.getElementById('password') as HTMLInputElement | null;

        const emailVal = data.email || emailEl?.value || '';
        const passwordVal = data.password || passwordEl?.value || '';

        router.post(
            route('login'),
            {
                email: emailVal,
                password: passwordVal,
                remember: data.remember,
            },
            {
                onFinish: () => reset('password'),
            }
        );
    };

    return (
        <GuestLayout showExternalLogo={false} showExternalFooter={false}>
            <Head title="Log in" />

            {/* Top-Left Brand Logo inside Card */}
            <div className="mb-6 sm:mb-8">
                <Link
                    href="/"
                    className="inline-block transition-transform hover:opacity-95"
                    aria-label="Vextroo Group Homepage"
                >
                    <img
                        src="/images/vextroo-logo-dark.png"
                        alt="Vextroo Group"
                        className="h-8 sm:h-9 w-auto object-contain select-none"
                    />
                </Link>
            </div>

            {/* Welcome Header */}
            <div className="mb-6 sm:mb-7">
                <h1 className="text-2xl sm:text-[28px] font-extrabold tracking-tight text-[#0F172A] leading-tight">
                    Welcome to Vextroo ERP
                </h1>
                <p className="mt-1.5 text-sm text-[#64748B]">
                    Secure staff access to your Vextroo workspace.
                </p>
            </div>

            {status && (
                <div className="mb-5 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-sm font-medium text-emerald-700">
                    {status}
                </div>
            )}

            <form onSubmit={submit} className="space-y-4">
                <div>
                    <label
                        htmlFor="email"
                        className="block text-sm font-semibold text-[#1E293B] mb-1.5"
                    >
                        Email or username
                    </label>

                    <TextInput
                        id="email"
                        type="text"
                        name="email"
                        value={data.email}
                        className="block w-full !rounded-xl !border-slate-200 !min-h-[48px] !h-12 px-4 text-sm text-[#161616] focus:!border-[#161616] focus:!ring-[#161616]/15"
                        autoComplete="username"
                        isFocused={true}
                        onChange={(e) => setData('email', e.target.value)}
                    />

                    <InputError message={errors.email} className="mt-1.5" />
                </div>

                <div>
                    <label
                        htmlFor="password"
                        className="block text-sm font-semibold text-[#1E293B] mb-1.5"
                    >
                        Password
                    </label>

                    <div className="relative flex items-center">
                        <TextInput
                            id="password"
                            type={showPassword ? 'text' : 'password'}
                            name="password"
                            value={data.password}
                            className="block w-full !rounded-xl !border-slate-200 !min-h-[48px] !h-12 pl-4 pr-11 text-sm text-[#161616] focus:!border-[#161616] focus:!ring-[#161616]/15"
                            autoComplete="current-password"
                            onChange={(e) => setData('password', e.target.value)}
                        />

                        <button
                            type="button"
                            onClick={() => setShowPassword(!showPassword)}
                            className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 focus:outline-none transition-colors"
                            aria-label={showPassword ? 'Hide password' : 'Show password'}
                        >
                            {showPassword ? (
                                <EyeOff className="h-5 w-5" />
                            ) : (
                                <Eye className="h-5 w-5" />
                            )}
                        </button>
                    </div>

                    <InputError message={errors.password} className="mt-1.5" />
                </div>

                <div className="flex items-center pt-0.5">
                    <label className="flex items-center cursor-pointer select-none">
                        <Checkbox
                            name="remember"
                            checked={data.remember}
                            onChange={(e) =>
                                setData(
                                    'remember',
                                    (e.target.checked || false) as false,
                                )
                            }
                            className="rounded border-slate-300 text-[#161616] focus:ring-[#161616]/20"
                        />
                        <span className="ms-2 text-xs font-medium text-[#475569]">
                            Remember me
                        </span>
                    </label>
                </div>

                <div className="pt-2">
                    <button
                        type="submit"
                        disabled={processing}
                        className="w-full h-12 flex items-center justify-center rounded-xl bg-[#DF0A14] hover:bg-[#C00912] active:scale-[0.99] text-white text-base font-bold transition-all shadow-sm disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        Sign in
                    </button>
                </div>

                {canResetPassword && (
                    <div className="flex justify-end pt-1">
                        <Link
                            href={route('password.request')}
                            className="text-sm font-semibold text-[#1E40AF] hover:underline transition-colors focus:outline-none focus:ring-1 focus:ring-[#1E40AF]"
                        >
                            Forgot password?
                        </Link>
                    </div>
                )}
            </form>

            {/* Card Footer */}
            <div className="mt-8 sm:mt-10 text-center text-xs text-[#94A3B8] font-normal tracking-wide">
                Secure access · Vextroo Group
            </div>
        </GuestLayout>
    );
}
