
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

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [submitting, setSubmitting] = useState(false);

  const {
    values,
    errors,
    setErrors,
    handleChange,
  } = useForm({
    name: "",
    email: "",
    password: "",
  });

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (submitting) return;

    setSubmitting(true);
    setErrors({});

    try {
      await register(values);

      toast.success("Registration successful");

      navigate("/login", { replace: true });
    } catch (error) {
      setErrors(getFieldErrors(error));
      toast.error(getApiError(error, "Registration failed"));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthLayout
      title="Register"
      subtitle="Welcome! Sign in using your social account or email to continue"
    >
      <div className="mt-7">
        <SocialAuth />
      </div>

      <form
        onSubmit={handleSubmit}
        className="mt-10 flex w-full max-w-[380px] flex-col sm:mt-14"
      >
        <div className="space-y-6">
          <InputField
            label="Name"
            type="text"
            name="name"
            placeholder="Name"
            autoComplete="name"
            value={values.name}
            onChange={handleChange}
            error={errors.name}
            minLength={2}
            maxLength={100}
            required
          />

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
            autoComplete="new-password"
            value={values.password}
            onChange={handleChange}
            error={errors.password}
            minLength={8}
            required
          />
        </div>

        <div className="mt-12 flex justify-center sm:mt-16">
          <Button
            type="submit"
            loading={submitting}
            className="min-w-[200px]"
          >
            {submitting ? "Registering..." : "Register"}
          </Button>
        </div>

        <p className="mt-7 text-center text-xs text-muted">
          Already have an account?{" "}
          <Link
            to="/login"
            className="font-medium text-primary hover:underline"
          >
            Login
          </Link>
        </p>
      </form>
    </AuthLayout>
  );
}
