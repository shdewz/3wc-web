import { Button } from '@heroui/react';
import { Link } from 'react-router-dom';
import { useAuth } from '@context/auth-context';

export const AuthErrorPage = () => {
  const { login } = useAuth();

  return (
    <section className="flex flex-col items-center justify-center gap-4 h-full py-20 text-center">
      <h1 className="text-3xl font-bold">Sign-in was cancelled</h1>
      <p className="text-default-600">
        You did not complete the sign-in. You can try again or return home.
      </p>
      <div className="flex gap-3">
        <Button color="primary" variant="flat" onPress={() => login()}>
          Try Again
        </Button>
        <Button as={Link} color="default" to="/" variant="flat">
          Go to Home
        </Button>
      </div>
    </section>
  );
};
