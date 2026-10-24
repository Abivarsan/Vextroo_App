import Checkbox from '@/Components/Checkbox';
import InputError from '@/Components/InputError';
import InputLabel from '@/Components/InputLabel';
import PrimaryButton from '@/Components/PrimaryButton';
import TextInput from '@/Components/TextInput';
import GuestLayout from '@/Layouts/GuestLayout';
import { Head, Link, router, useForm } from '@inertiajs/react';
import { FormEventHandler } from 'react';

export default function Login({
    status,
    canResetPassword,
}: {
    status?: string;
    canResetPassword: boolean;
}) {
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
        <GuestLayout>
            <Head title="Log in" />

            <div className="mb-6 text-center">
                <h1 className="text-xl font-bold tracking-tight text-[#161616]">Welcome Back</h1>
                <p className="mt-1 text-xs text-[#666666]">Enter your credentials to access operations.</p>
            </div>

            {status && (
                <div className="mb-4 rounded-lg border border-emerald-200 bg-emerald-50 p-3 text-sm font-medium text-emerald-700">
                    {status}
                </div>
            )}

            <form onSubmit={submit} className="space-y-4">
                <div>
                    <InputLabel htmlFor="email" value="Email or Username" />

                    <TextInput
                        id="email"
                        type="text"
                        name="email"
                        placeholder="user@vextroo.com or username"
                        value={data.email}
                        className="mt-1 block w-full"
                        autoComplete="username"
                        isFocused={true}
                        onChange={(e) => setData('email', e.target.value)}
                    />

                    <InputError message={errors.email} />
                </div>

                <div>
                    <InputLabel htmlFor="password" value="Password" />

                    <TextInput
                        id="password"
                        type="password"
                        name="password"
                        placeholder="Enter your password"
                        value={data.password}
                        className="mt-1 block w-full"
                        autoComplete="current-password"
                        onChange={(e) => setData('password', e.target.value)}
                    />

                    <InputError message={errors.password} />
                </div>

                <div className="flex items-center justify-between pt-1">
                    <label className="flex items-center cursor-pointer">
                        <Checkbox
                            name="remember"
                            checked={data.remember}
                            onChange={(e) =>
                                setData(
                                    'remember',
                                    (e.target.checked || false) as false,
                                )
                            }
                        />
                        <span className="ms-2 text-xs font-medium text-[#161616]">
                            Remember me
                        </span>
                    </label>

                    {canResetPassword && (
                        <Link
                            href={route('password.request')}
                            className="text-xs text-[#666666] underline transition hover:text-[#DF0A14] focus:outline-none focus:ring-1 focus:ring-[#DF0A14]"
                        >
                            Forgot password?
                        </Link>
                    )}
                </div>

                <div className="pt-2">
                    <PrimaryButton className="w-full py-2.5 text-sm" disabled={processing}>
                        Sign In
                    </PrimaryButton>
                </div>

                <div className="mt-4 pt-4 border-t border-[#EBEBEB] text-center text-xs text-[#888888]">
                    Default Admin: <span className="font-mono text-[#161616] font-semibold">admin@vextroo.com</span> &bull; Password: <span className="font-mono text-[#161616] font-semibold">Password123!</span>
                </div>
            </form>
        </GuestLayout>
    );
}
