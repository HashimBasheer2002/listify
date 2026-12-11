
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";

import AuthLayout from "../layouts/AuthLayout";
import SocialAuth from "../components/auth/SocialAuth";
import InputField from "../components/common/InputField";
import Button from "../components/common/Button";

import { useAuth } from "../hooks/useAuth";
import useForm from "../hooks/useForm";
import { getApiError, getFieldErrors } from "../utils/api-error";

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();

  const [submitting, setSubmitting] = useState(false);

  const {
    values,
    errors,
    setErrors,
    handleChange,
  } = useForm({
    email: "",
    password: "",
  });

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (submitting) return;

    setSubmitting(true);
    setErrors({});

    try {
      await login(values);

      toast.success("Login successful");

      navigate("/dashboard", { replace: true });
    } catch (error) {
      setErrors(getFieldErrors(error));
      toast.error(getApiError(error, "Login failed"));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthLayout
      title="Login"
      subtitle="Welcome back! Sign in using your social account or email to continue"
    >
      <div className="mt-7">
        <SocialAuth />
      </div>

      <form
        onSubmit={handleSubmit}
        className="mt-16 flex w-full max-w-[380px] flex-col sm:mt-24"
      >
        <div className="space-y-6">
          <InputField
            label="Email"
            type="email"
            name="email"
            placeholder="Email"
            autoComplete="email"
            value={values.email}
            onChange={handleChange}
            error={errors.email}
            required
          />

          <InputField
            label="Password"
            type="password"
            name="password"
            placeholder="Password"
            autoComplete="current-password"
            value={values.password}
            onChange={handleChange}
            error={errors.password}
            required
          />
        </div>

        <div className="mt-16 flex justify-center sm:mt-20">
          <Button
            type="submit"
            loading={submitting}
            className="min-w-[200px]"
          >
            {submitting ? "Logging in..." : "Login"}
          </Button>
        </div>

        <p className="mt-7 text-center text-xs text-muted">
          Don't have an account?{" "}
          <Link
            to="/register"
            className="font-medium text-primary hover:underline"
          >
            Register
          </Link>
        </p>
      </form>
    </AuthLayout>
  );
}
