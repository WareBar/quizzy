import { useEffect, useRef, useState } from 'react';
import { GoogleLogin, type CredentialResponse } from '@react-oauth/google';
import { useAuth } from '../context/auth-context';
import { useToast } from '../hooks/useToast';
import { useNavigate } from 'react-router-dom';

type GoogleLoginButtonProps = {
    text?: 'signin_with' | 'signup_with';
};

export default function GoogleLoginButton({ text = 'signin_with' }: GoogleLoginButtonProps) {
    const { loginWithGoogle } = useAuth();
    const { toast } = useToast();
    const navigate = useNavigate();
    const containerRef = useRef<HTMLDivElement>(null);
    const [width, setWidth] = useState(0);

    useEffect(() => {
        const el = containerRef.current;
        if (!el) return;

        const observer = new ResizeObserver(([entry]) => {
            setWidth(Math.min(Math.floor(entry.contentRect.width), 400));
        });
        observer.observe(el);
        return () => observer.disconnect();
    }, []);

    const handleGoogleSuccess = async (credentialResponse: CredentialResponse) => {
        const token = credentialResponse.credential;
        if (!token) {
            toast.error('Google login failed.');
            return;
        }
        const result = await loginWithGoogle(token);

        if (result.success) {
            toast.success(`Welcome ${result.user?.username || 'back'}!`);
            navigate('/dashboard/home');
        } else {
            toast.error(result.error?.detail || 'Google login failed.');
        }
    };

    const handleGoogleError = () => {
        toast.error('Google login was cancelled or failed.');
    };

    return (
        <div ref={containerRef} className="flex min-h-10 w-full justify-center">
            {width > 0 && (
                <GoogleLogin
                    width={width}
                    onSuccess={handleGoogleSuccess}
                    onError={handleGoogleError}
                    shape="pill"
                    size="large"
                    text={text}
                />
            )}
        </div>
    );
}
