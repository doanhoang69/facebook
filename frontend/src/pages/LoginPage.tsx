import { Link, useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";

import Button from "../components/atoms/Button";
import { AxiosError } from "axios";
import { useState } from "react";
import Spinner from "../components/atoms/Spinner";
import { useLogin } from "../hooks/auth/useLogin";
import { TextInput } from "../components/atoms/TextInput";

type LoginFormInputs = {
  email: string;
  password: string;
};

const LoginPage = () => {
  const navigate = useNavigate();

  const { mutate, isPending } = useLogin();
  const [loginError, setLoginError] = useState<string | null>(null);
  const { register, handleSubmit } = useForm<LoginFormInputs>();

  const onSubmit = (data: LoginFormInputs) => {
    mutate(data, {
      onSuccess: () => {
        navigate("/", {
          replace: true,
        });
      },
      onError: (err) => {
        if (err instanceof AxiosError)
          setLoginError(err.response?.data.message ?? "Something went wrong");
      },
    });
  };

  return (
    <div className="flex flex-col gap-5 h-full items-center pt-15">
      <h1 className="text-[52px] text-primary font-bold">facebook</h1>
      <div className="h-auto w-96 rounded-md bg-white p-4 shadow-md">
        <form onSubmit={handleSubmit(onSubmit)}>
          <TextInput
            inputSize="large"
            type="text"
            placeholder="Email address or phone number"
            {...register("email", {
              required: "Email or phone is required",
            })}
          />

          <TextInput
            inputSize="large"
            type="password"
            placeholder="Password"
            {...register("password", { required: "Password is required" })}
          />
          {loginError && (
            <p className="text-sm italic text-red-500">{loginError}</p>
          )}

          <button
            className="w-full bg-blue-500 hover:bg-primary px-10 py-3 rounded-lg text-white text-xl font-semibold cursor-pointer"
            disabled={isPending}
          >
            {isPending ? <Spinner /> : "Login"}
          </button>

          <div className="mt-2 border-b border-gray-300 pb-3 text-center">
            <p className="cursor-pointer text-primary hover:underline">
              Forgot password?
            </p>
          </div>
        </form>

        <div className="mt-5 text-center">
          <Link to="/register">
            <Button size="large" bg="bg-greenLight" fontSize="text-md">
              Create New Account
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
