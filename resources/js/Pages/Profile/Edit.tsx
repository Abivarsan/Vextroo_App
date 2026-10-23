import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { PageProps } from '@/types';
import { Head } from '@inertiajs/react';
import DeleteUserForm from './Partials/DeleteUserForm';
import UpdatePasswordForm from './Partials/UpdatePasswordForm';
import UpdateProfileInformationForm from './Partials/UpdateProfileInformationForm';

export default function Edit({
    mustVerifyEmail,
    status,
}: PageProps<{ mustVerifyEmail: boolean; status?: string }>) {
    return (
        <AuthenticatedLayout
            header={
                <div>
                    <h1 className="text-xl font-bold text-[#161616] tracking-tight">
                        User Profile & Account Security
                    </h1>
                    <p className="text-sm text-[#666666]">
                        Manage your personal credentials, contact email, and login authentication password.
                    </p>
                </div>
            }
        >
            <Head title="Profile" />

            <div className="py-6">
                <div className="space-y-6">
                    <div className="bg-[#FFFFFF] border border-[#D1D1D1] p-6 shadow-sm rounded-xl">
                        <UpdateProfileInformationForm
                            mustVerifyEmail={mustVerifyEmail}
                            status={status}
                            className="max-w-xl"
                        />
                    </div>

                    <div className="bg-[#FFFFFF] border border-[#D1D1D1] p-6 shadow-sm rounded-xl">
                        <UpdatePasswordForm className="max-w-xl" />
                    </div>

                    <div className="bg-[#FFFFFF] border border-[#D1D1D1] p-6 shadow-sm rounded-xl">
                        <DeleteUserForm className="max-w-xl" />
                    </div>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
