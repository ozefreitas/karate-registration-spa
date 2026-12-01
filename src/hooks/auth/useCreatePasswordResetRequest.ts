import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useSnackbar } from "notistack";
import { ApiError, AuthService, PasswordRecoveryService } from "../../openapi";
import { callNotiStack } from "../../utils/utils";

const getApiErrorMessages = (value: unknown): string[] => {
  if (typeof value === "string") {
    return value.trim() ? [value.trim()] : [];
  }
  if (Array.isArray(value)) {
    return value.flatMap(getApiErrorMessages);
  }
  if (typeof value === "object" && value !== null) {
    return Object.values(value).flatMap(getApiErrorMessages);
  }
  return [];
};

const getApiErrorMessage = (error: unknown) => {
  if (error instanceof ApiError) {
    const messages = getApiErrorMessages(error.body);
    if (messages.length > 0) {
      return messages.join(" ");
    }
  }
  return "Ocorreu um erro. Tente novamente.";
};

export const useCreatePasswordResetRequest = () => {
  const { enqueueSnackbar } = useSnackbar();

  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: PasswordRecoveryService.passwordRecoveryRequestCreate,
    onSuccess: (data: any) => {
      callNotiStack(enqueueSnackbar, data.message, "success", 5000);
      queryClient.invalidateQueries({ queryKey: ["password-requests"] });
    },
    onError: (error) => {
      callNotiStack(enqueueSnackbar, getApiErrorMessage(error), "error", 5000);
    },
  });
};

export const useCreatePasswordRecoveryURL = () => {
  const { enqueueSnackbar } = useSnackbar();

  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: PasswordRecoveryService.passwordRecoveryGenerateUrlCreate,
    onSuccess: () => {
      callNotiStack(
        enqueueSnackbar,
        "URL criado com sucesso!",
        "success",
        5000,
      );
      queryClient.invalidateQueries({ queryKey: ["password-requests"] });
    },
    onError: () => {
      callNotiStack(
        enqueueSnackbar,
        "Ocorreu um erro! Tente novamente.",
        "error",
        3000,
      );
    },
  });
};

export const useConfirmPassword = () => {
  const { enqueueSnackbar } = useSnackbar();

  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      uidb,
      token,
      data,
    }: {
      uidb: string;
      token: string;
      data: any;
    }) =>
      PasswordRecoveryService.passwordRecoveryConfirmCreate(token, uidb, data),
    onSuccess: () => {
      callNotiStack(
        enqueueSnackbar,
        "Password alterada com sucesso!",
        "success",
        5000,
      );
      queryClient.invalidateQueries({ queryKey: ["password-requests"] });
    },
    onError: (error) => {
      callNotiStack(enqueueSnackbar, getApiErrorMessage(error), "error", 5000);
    },
  });
};

export const useCreateNewPasswordRequest = () => {
  const { enqueueSnackbar } = useSnackbar();

  return useMutation({
    mutationFn: ({ data }: { data: any }) =>
      AuthService.authChangePasswordCreate(data),
    onSuccess: () => {
      callNotiStack(
        enqueueSnackbar,
        "Palavra-passe alterada com sucesso!",
        "success",
        5000,
      );
    },
    onError: (error) => {
      callNotiStack(enqueueSnackbar, getApiErrorMessage(error), "error", 3000);
    },
  });
};
