"use client";

import { useState } from "react";
import Link from "next/link";
import { Quantico } from "next/font/google";
import { Eye, EyeOff } from "lucide-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { registerSchema, RegisterFormData } from "@/lib/schemas";
import { useRegisterMutation } from "@/store/queries/useAuthQueries";
import { GoogleSignInButton } from "./GoogleSignInButton";

const quantico = Quantico({ 
  weight: ["400", "700"], 
  style: ["normal", "italic"], 
  subsets: ["latin"], 
  display: "swap" 
});

export function RegisterForm() {
  const [showPassword, setShowPassword] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  const registerMutation = useRegisterMutation();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<RegisterFormData>({
    resolver: zodResolver(registerSchema),
  });

  const onSubmit = (data: RegisterFormData) => {
    setErrorMessage("");
    registerMutation.mutate(data, {
      onSuccess: () => {
        window.location.href = "/login"; // Beralih ke halaman login setelah registrasi sukses
      },
       onError: (err: Error) => {
        setErrorMessage(err.message || "Gagal mendaftarkan akun");
      },
    });
  };

  return (
    <div className="bg-white/50 backdrop-blur-md border border-white/80 rounded-3xl p-6 md:p-8 shadow-2xl">
      <div className="text-center mb-8">
        <h2 className={`${quantico.className} text-3xl md:text-4xl font-bold text-[#0B0A33] mb-3`}>
          Daftar Akun
        </h2>
        <p className="text-sm md:text-base text-gray-700">
          Sebelum akses sistem ini, silahkan daftarkan Akun Anda ya!
        </p>
      </div>

      {errorMessage && (
        <div className="mb-4 p-3 bg-red-50 border border-red-200 text-red-600 text-xs rounded-xl font-medium text-center">
          {errorMessage}
        </div>
      )}

      <form className="flex flex-col gap-4" onSubmit={handleSubmit(onSubmit)}>
        <div>
          <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-2">
            Nama Lengkap Anda
          </label>
          <input 
            type="text" 
            placeholder="Ketik nama lengkap Anda di sini..." 
            {...register("fullName")}
            className="w-full bg-white/80 border border-white rounded-xl px-4 py-3 text-sm text-gray-800 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-[#5C7BEF] shadow-sm"
          />
          {errors.fullName && <p className="text-red-500 text-xs mt-1 font-medium">{errors.fullName.message}</p>}
        </div>

        <div>
          <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-2">
            Email Anda
          </label>
          <input 
            type="email" 
            placeholder="Ketik email Anda di sini..." 
            {...register("email")}
            className="w-full bg-white/80 border border-white rounded-xl px-4 py-3 text-sm text-gray-800 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-[#5C7BEF] shadow-sm"
          />
          {errors.email && <p className="text-red-500 text-xs mt-1 font-medium">{errors.email.message}</p>}
        </div>

        <div>
          <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-2">
            Kata Sandi
          </label>
          <div className="relative">
            <input 
              type={showPassword ? "text" : "password"} 
              placeholder="Ketik kata sandi Anda di sini..." 
              {...register("password")}
              className="w-full bg-white/80 border border-white rounded-xl px-4 py-3 text-sm text-gray-800 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-[#5C7BEF] shadow-sm pr-10"
            />
            <button 
              type="button" 
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-800 cursor-pointer"
            >
              {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>
          {errors.password && <p className="text-red-500 text-xs mt-1 font-medium">{errors.password.message}</p>}
        </div>

        <button 
          type="submit" 
          disabled={registerMutation.isPending}
          className="mt-3 w-full bg-[#0C134F] hover:bg-[#1D267D] text-white font-bold py-3.5 rounded-xl shadow-lg transition-all duration-300 tracking-wider text-sm cursor-pointer disabled:opacity-50"
        >
          {registerMutation.isPending ? "Memproses..." : "Daftarkan Akun"}
        </button>

        <div className="relative flex items-center justify-center my-2">
          <div className="absolute inset-0 flex items-center"><div className="w-full border-t border-gray-400/40"></div></div>
          <span className="relative bg-white/60 px-4 text-xs font-semibold text-gray-500 uppercase rounded-full">Atau</span>
        </div>

          <GoogleSignInButton text="signup_with" onError={setErrorMessage} />

        <p className="text-center text-sm text-gray-700 mt-2">
          Sudah punya akun? <Link href="/login" className="font-bold text-[#0C134F] hover:underline">Masuk</Link>
        </p>
      </form>
    </div>
  );
}