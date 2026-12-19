import { Link, useSearchParams } from "react-router-dom";
import { useState, useMemo } from "react";
import AuthCard from "../components/auth/AuthCard";

export default function Login() {
    const [searchParams] = useSearchParams();
    const error = searchParams.get('error');
    const [dismissedError, setDismissedError] = useState(null);

    const errorBanner = useMemo(() => {
        if (!error || dismissedError === error) return null;
        switch (error) {
            case 'banned':
                return { title: "Account Suspended", description: "Your account has been banned for violating our terms." };
            case 'oidc_failed':
                return { title: "Sign-in Failed", description: "Single sign-on with Stackryze Auth did not complete. Start a fresh sign-in below." };
            case 'server_error':
                return { title: "Server Error", description: "An authentication server error occurred while establishing your session." };
            default:
                return { title: "Login Failed", description: error };
        }
    }, [error, dismissedError]);

    return (
        <AuthCard
            title="Sign in to Stackryze"
            subtitle="Use your Stackryze account to manage your subdomains."
            note="You'll be redirected to Stackryze Account to sign in with your email, passkey, or connected provider."
            error={errorBanner}
            onDismissError={() => setDismissedError(error)}
            footer={
                <>
                    Don't have an account?{" "}
                    <Link to="/signup" className="font-medium text-foreground underline underline-offset-4 hover:text-signal">
                        Create one
                    </Link>
                </>
            }
        />
    );
}
