import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export interface BillLineItem {
    itemId: bigint;
    name: string;
    quantity: bigint;
    price: bigint;
}
export interface ServiceItem {
    id: bigint;
    name: string;
    isCustom: boolean;
    price: bigint;
}
export interface Bill {
    id: bigint;
    total: bigint;
    createdAt: bigint;
    items: Array<BillLineItem>;
}
export interface backendInterface {
    addCustomServiceItem(name: string, price: bigint): Promise<ServiceItem>;
    createBill(lineItems: Array<[bigint, bigint]>): Promise<Bill>;
    deleteCustomServiceItem(id: bigint): Promise<void>;
    getAllBills(): Promise<Array<Bill>>;
    getAllServiceItems(): Promise<Array<ServiceItem>>;
    getBill(id: bigint): Promise<Bill>;
    getServiceItem(id: bigint): Promise<ServiceItem>;
}
