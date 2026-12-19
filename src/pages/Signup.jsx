import { Link } from "react-router-dom";
import AuthCard from "../components/auth/AuthCard";

export default function Signup() {
    return (
        <AuthCard
            title="Create your account"
            subtitle="One Stackryze account to claim free subdomains."
            note="You'll be redirected to Stackryze Account to create an account or sign in securely."
            footer={
                <>
                    Already have an account?{" "}
                    <Link to="/login" className="font-medium text-foreground underline underline-offset-4 hover:text-signal">
                        Sign in
                    </Link>
                </>
            }
        />
    );
}
