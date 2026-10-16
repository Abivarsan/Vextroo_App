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
                    <h1 className="text-xl font-bold text-[#FFFFFF] tracking-tight">
                        User Profile & Account Security
                    </h1>
                    <p className="text-sm text-[#E0E0E0]">
                        Manage your personal credentials, contact email, and login authentication password.
                    </p>
                </div>
            }
        >
            <Head title="Profile" />

            <div className="py-6">
                <div className="space-y-6">
                    <div className="bg-[#1E1E1E] border border-[#2E2E2E] p-6 shadow-sm rounded-xl">
                        <UpdateProfileInformationForm
                            mustVerifyEmail={mustVerifyEmail}
                            status={status}
                            className="max-w-xl"
                        />
                    </div>

                    <div className="bg-[#1E1E1E] border border-[#2E2E2E] p-6 shadow-sm rounded-xl">
                        <UpdatePasswordForm className="max-w-xl" />
                    </div>

                    <div className="bg-[#1E1E1E] border border-[#2E2E2E] p-6 shadow-sm rounded-xl">
                        <DeleteUserForm className="max-w-xl" />
                    </div>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
