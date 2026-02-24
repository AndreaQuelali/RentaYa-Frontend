import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { notificationApi } from "@/lib/notificationApi";
import { Notification, NotificationFilters } from "@/types/notification";
import { useNotificationContext } from "@/context/NotificationContext";
import { getErrorMessage } from "@/utils/errorHelpers";
import { Alert } from "react-native";
import { AxiosError } from "axios";

export const useNotifications = (filters?: NotificationFilters) => {
  const queryClient = useQueryClient();
  const { unreadCount, refreshUnreadCount, decrementUnreadCount, resetUnreadCount } = useNotificationContext();

  const {
    data: notifications = [],
    isLoading: loading,
    isRefetching: refreshing,
    refetch: refresh,
  } = useQuery<Notification[], AxiosError<{ message?: string }>>({
    queryKey: ["notifications", filters],
    queryFn: () => notificationApi.getNotifications(filters),
  });

  const markAsReadMutation = useMutation<Notification, AxiosError<{ message?: string }>, string>({
    mutationFn: (notificationId) => notificationApi.markAsRead(notificationId),
    onSuccess: (_, notificationId) => {
      // Optimistic update of local cache
      queryClient.setQueryData<Notification[]>(["notifications", filters], (prev) =>
        prev ? prev.map((n) => (n.id === notificationId ? { ...n, read: true } : n)) : []
      );
      queryClient.invalidateQueries({ queryKey: ["notifications"] });
      decrementUnreadCount();
      refreshUnreadCount();
    },
    onError: (err) => {
      const message = getErrorMessage(err, "No se pudo marcar como leída");
      Alert.alert("Error", message);
    },
  });

  const markAllAsReadMutation = useMutation<{ count: number } | undefined, AxiosError<{ message?: string }>, void>({
    mutationFn: () => notificationApi.markAllAsRead(),
    onSuccess: () => {
      queryClient.setQueryData<Notification[]>(["notifications", filters], (prev) =>
        prev ? prev.map((n) => ({ ...n, read: true })) : []
      );
      queryClient.invalidateQueries({ queryKey: ["notifications"] });
      resetUnreadCount();
      refreshUnreadCount();
    },
    onError: (err) => {
      const message = getErrorMessage(err, "No se pudieron marcar todas como leídas");
      Alert.alert("Error", message);
    },
  });

  const deleteNotificationMutation = useMutation<{ success: boolean; message: string }, AxiosError<{ message?: string }>, string>({
    mutationFn: (notificationId) => notificationApi.deleteNotification(notificationId),
    onSuccess: (_, notificationId) => {
      // Find item to see if it was unread
      const cached = queryClient.getQueryData<Notification[]>(["notifications", filters]);
      const target = cached?.find((n) => n.id === notificationId);

      queryClient.setQueryData<Notification[]>(["notifications", filters], (prev) =>
        prev ? prev.filter((n) => n.id !== notificationId) : []
      );
      queryClient.invalidateQueries({ queryKey: ["notifications"] });

      if (target && !target.read) {
        decrementUnreadCount();
      }
      refreshUnreadCount();
    },
    onError: (err) => {
      const message = getErrorMessage(err, "No se pudo eliminar la notificación");
      Alert.alert("Error", message);
    },
  });

  const deleteAllNotificationsMutation = useMutation<{ count: number } | undefined, AxiosError<{ message?: string }>, void>({
    mutationFn: () => notificationApi.deleteAllNotifications(),
    onSuccess: () => {
      queryClient.setQueryData<Notification[]>(["notifications", filters], () => []);
      queryClient.invalidateQueries({ queryKey: ["notifications"] });
      resetUnreadCount();
      refreshUnreadCount();
    },
    onError: (err) => {
      const message = getErrorMessage(err, "No se pudieron eliminar las notificaciones");
      Alert.alert("Error", message);
    },
  });

  return {
    notifications,
    unreadCount,
    loading,
    refreshing,
    refresh,
    markAsRead: markAsReadMutation.mutateAsync,
    markAllAsRead: markAllAsReadMutation.mutateAsync,
    deleteNotification: deleteNotificationMutation.mutateAsync,
    deleteAllNotifications: deleteAllNotificationsMutation.mutateAsync,
  };
};
