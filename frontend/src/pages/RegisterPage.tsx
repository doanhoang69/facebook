import { useForm } from "react-hook-form";

import Button from "../components/atoms/Button";
import { TextInput } from "../components/atoms/TextInput";

type FormData = {
  emailOrPhone: string;
  password: string;
};

const RegisterPage = () => {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<FormData>();

  const onSubmit = (data: FormData) => {
    console.log("Form data:", data);
  };

  return (
    <div className="flex h-full w-full items-center justify-center">
      <div className="h-auto w-96 rounded-md bg-white p-4 shadow-md">
        <form onSubmit={handleSubmit(onSubmit)}>
          <TextInput
            inputSize="large"
            type="text"
            placeholder="Email address or phone number"
            {...register("emailOrPhone", {
              required: "Email or phone is required",
            })}
            error={errors.emailOrPhone?.message}
          />

          <TextInput
            inputSize="large"
            type="password"
            placeholder="Password"
            {...register("password", { required: "Password is required" })}
            error={errors.password?.message}
          />

          <Button
            type="submit"
            size="large"
            block
            fontSize="text-xl"
            fontWeight="font-bold"
          >
            Register
          </Button>
        </form>
      </div>
    </div>
  );
};

export default RegisterPage;
