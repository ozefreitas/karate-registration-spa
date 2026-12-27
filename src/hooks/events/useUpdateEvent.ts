import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useSnackbar } from "notistack";
import { useTranslation } from "react-i18next";
import { EventsService } from "../../openapi";
import { apiClient } from "../../api/apiClient";
import { callNotiStack } from "../../utils/utils";

export const useUpdateEventData = () => {
  const { t } = useTranslation();
  const { enqueueSnackbar } = useSnackbar();

  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ eventId, data }: { eventId: string; data: any }) =>
      EventsService.eventsUpdate(eventId, data),
    onSuccess: () => {
      callNotiStack(
        enqueueSnackbar,
        t("events.messages.updated"),
        "success",
        5000,
      );
      queryClient.invalidateQueries({ queryKey: ["events"] });
      queryClient.invalidateQueries({ queryKey: ["single-event"] });
      queryClient.invalidateQueries({ queryKey: ["last-event"] });
      queryClient.invalidateQueries({ queryKey: ["next-event"] });
    },
    onError: () => {
      callNotiStack(
        enqueueSnackbar,
        t("events.messages.error"),
        "error",
        3000,
      );
    },
  });
};

export const usePatchEventData = () => {
  const { t } = useTranslation();
  const { enqueueSnackbar } = useSnackbar();

  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ eventId, data }: { eventId: string; data: any }) =>
      EventsService.eventsPartialUpdate(eventId, data),
    onSuccess: () => {
      callNotiStack(
        enqueueSnackbar,
        t("events.messages.updated"),
        "success",
      );
      queryClient.invalidateQueries({ queryKey: ["events"] });
      queryClient.invalidateQueries({ queryKey: ["single-event"] });
      queryClient.invalidateQueries({ queryKey: ["last-event"] });
      queryClient.invalidateQueries({ queryKey: ["next-event"] });
    },
    onError: () => {
      callNotiStack(
        enqueueSnackbar,
        t("events.messages.error"),
        "error",
        3000,
      );
    },
  });
};

export const useUploadEventFile = () => {
  const { t } = useTranslation();
  const { enqueueSnackbar } = useSnackbar();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ eventId, file }: { eventId: string; file: File }) => {
      const formData = new FormData();
      formData.append("file", file);
      return apiClient.patch(
        `/events/${encodeURIComponent(eventId)}/`,
        formData,
      );
    },
    onSuccess: () => {
      callNotiStack(
        enqueueSnackbar,
        t("events.messages.fileUpdated"),
        "success",
      );
      queryClient.invalidateQueries({ queryKey: ["events"] });
      queryClient.invalidateQueries({ queryKey: ["single-event"] });
      queryClient.invalidateQueries({ queryKey: ["last-event"] });
      queryClient.invalidateQueries({ queryKey: ["next-event"] });
    },
    onError: () => {
      callNotiStack(
        enqueueSnackbar,
        t("events.messages.fileError"),
        "error",
        3000,
      );
    },
  });
};
