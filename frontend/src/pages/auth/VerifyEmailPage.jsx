import { useEffect, useRef } from "react";
import { useNavigate, useSearchParams, Link } from "react-router-dom";
import { CheckCircle, XCircle, Loader2 } from "lucide-react";
import { useVerifyEmail } from "../../hooks/useAuth";
import AuthLayout from "../../components/layout/AuthLayout";

const VerifyEmailPage = () => {
  const [searchParams] = useSearchParams();
  const token = searchParams.get("token");
  const navigate = useNavigate();

  const { mutate: verifyEmail, isPending, isSuccess, isError, error } = useVerifyEmail();

  // Prevent strict mode double-firing from causing 400 (already verified / token not found) errors on the second request
  const hasFired = useRef(false);

  useEffect(() => {
    if (!token) return;
    if (hasFired.current) return;

    hasFired.current = true;
    verifyEmail(token);
  }, [token, verifyEmail]);

  if (!token) {
    return (
      <AuthLayout title="Invalid Link">
        <div className="text-center">
          <XCircle className="mx-auto h-12 w-12 text-red-500 mb-4" />
          <p className="text-gray-600 mb-6">
            The verification link is missing or invalid.
          </p>
          <Link to="/login" className="text-primary-600 font-medium hover:underline">
            Go to Login
          </Link>
        </div>
      </AuthLayout>
    );
  }

  return (
    <AuthLayout title="Email Verification">
      <div className="text-center py-4">
        {isPending && (
          <div className="flex flex-col items-center">
            <Loader2 className="h-12 w-12 text-primary-500 animate-spin mb-4" />
            <p className="text-gray-600">Verifying your email address...</p>
          </div>
        )}

        {isSuccess && (
          <div className="flex flex-col items-center">
            <CheckCircle className="h-12 w-12 text-green-500 mb-4" />
            <h3 className="text-lg font-bold text-gray-900 mb-2">Email Verified!</h3>
            <p className="text-gray-600 mb-6">
              Your email address has been successfully verified. You can now log in to your account.
            </p>
            <Link
              to="/login"
              className="w-full flex justify-center py-2.5 px-4 border border-transparent rounded-lg shadow-sm text-sm font-medium text-white bg-primary-600 hover:bg-primary-700"
            >
              Continue to Login
            </Link>
          </div>
        )}

        {isError && (
          <div className="flex flex-col items-center">
            <XCircle className="h-12 w-12 text-red-500 mb-4" />
            <h3 className="text-lg font-bold text-gray-900 mb-2">Verification Failed</h3>
            <p className="text-gray-600 mb-6">
              {error.response?.data?.message || "The verification link is invalid or has expired."}
            </p>
            <Link
              to="/login"
              className="w-full flex justify-center py-2.5 px-4 border border-gray-300 rounded-lg shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50"
            >
              Back to Login
            </Link>
          </div>
        )}
      </div>
    </AuthLayout>
  );
};

export default VerifyEmailPage;
