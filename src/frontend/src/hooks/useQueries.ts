import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { Bill, ServiceItem } from "../backend.d";
import { useActor } from "./useActor";

export function useGetServiceItems() {
  const { actor, isFetching } = useActor();
  return useQuery<ServiceItem[]>({
    queryKey: ["serviceItems"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getAllServiceItems();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useGetAllBills() {
  const { actor, isFetching } = useActor();
  return useQuery<Bill[]>({
    queryKey: ["bills"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getAllBills();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useAddCustomItem() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ name, price }: { name: string; price: bigint }) => {
      if (!actor) throw new Error("Actor not ready");
      return actor.addCustomServiceItem(name, price);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["serviceItems"] });
    },
  });
}

export function useDeleteCustomItem() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: bigint) => {
      if (!actor) throw new Error("Actor not ready");
      return actor.deleteCustomServiceItem(id);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["serviceItems"] });
    },
  });
}

export function useCreateBill() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (lineItems: Array<[bigint, bigint]>) => {
      if (!actor) throw new Error("Actor not ready");
      return actor.createBill(lineItems);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["bills"] });
    },
  });
}
