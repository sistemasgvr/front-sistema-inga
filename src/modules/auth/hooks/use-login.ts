"use client";

import { useEffect, useState } from "react";
import { useToast } from "@/components/ui/toast/ToastContext";
import { useRouter } from "next/navigation";
import { getStoredToken, login } from "../services/auth.service";
import type { LoginFormErrors, LoginMetodo } from "../types/auth.types";

export function useLogin() {
  const { toast } = useToast();
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [pin, setPin] = useState("");
  const [metodo, setMetodoState] = useState<LoginMetodo>("password");
  const [rememberMe, setRememberMe] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState<LoginFormErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  useEffect(() => {
    if (getStoredToken()) router.replace("/dashboard");
  }, [router]);

  /** Al seguir marcando, el aviso del intento anterior ya no aplica. */
  const cambiarPin = (valor: string) => {
    setPin(valor);
    setErrors((prev) => (prev.pin ? { ...prev, pin: undefined } : prev));
  };

  /** Cambia entre contraseña y PIN; limpia los errores de la clave anterior. */
  const setMetodo = (nuevo: LoginMetodo) => {
    setMetodoState(nuevo);
    setPin("");
    setShowPassword(false);
    setErrors((prev) => ({ email: prev.email }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrors({});

    const newErrors: LoginFormErrors = {};
    if (metodo === "pin") {
      // El PIN basta por sí solo: no lleva correo ni contraseña.
      if (!/^\d{4,6}$/.test(pin)) newErrors.pin = "Marca un PIN de 4 a 6 dígitos.";
    } else {
      if (!email.trim()) {
        newErrors.email = "Ingresa tu correo electrónico.";
      } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
        newErrors.email = "Ingresa un correo electrónico válido.";
      }
      if (!password) {
        newErrors.password = "Ingresa tu contraseña.";
      } else if (password.length < 6) {
        newErrors.password = "La contraseña debe tener al menos 6 caracteres.";
      }
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    setIsSubmitting(true);

    const result = await login({
      email,
      password: metodo === "pin" ? pin : password,
      metodo,
      rememberMe,
    });

    if (!result.ok) {
      toast("error", "No se pudo iniciar sesión", result.message);
      if (metodo === "pin") setPin("");
      setIsSubmitting(false);
      return;
    }

    router.push("/dashboard");
  };

  return {
    email,
    setEmail,
    password,
    setPassword,
    pin,
    setPin: cambiarPin,
    metodo,
    setMetodo,
    rememberMe,
    setRememberMe,
    showPassword,
    setShowPassword,
    errors,
    isSubmitting,
    handleSubmit,
  };
}
