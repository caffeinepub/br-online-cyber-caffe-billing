import Map "mo:core/Map";
import Array "mo:core/Array";
import Nat "mo:core/Nat";
import Int "mo:core/Int";
import Time "mo:core/Time";
import Order "mo:core/Order";
import Runtime "mo:core/Runtime";
import Iter "mo:core/Iter";

actor {
  type BillLineItem = {
    itemId : Nat;
    name : Text;
    price : Nat;
    quantity : Nat;
  };

  type ServiceItem = {
    id : Nat;
    name : Text;
    price : Nat;
    isCustom : Bool;
  };

  module ServiceItem {
    public func compare(item1 : ServiceItem, item2 : ServiceItem) : Order.Order {
      switch (Nat.compare(item1.price, item2.price)) {
        case (#equal) { Text.compare(item1.name, item2.name) };
        case (other) { other };
      };
    };
  };

  type Bill = {
    id : Nat;
    items : [BillLineItem];
    total : Nat;
    createdAt : Int;
  };

  func initialServiceItems() : [(Nat, ServiceItem)] {
    [
      (1, { id = 1; name = "Xerox (per page)"; price = 5; isCustom = false }),
      (2, { id = 2; name = "Xerox Both Side (per page)"; price = 10; isCustom = false }),
      (3, { id = 3; name = "Colour Xerox (per page)"; price = 10; isCustom = false }),
      (4, { id = 4; name = "Print Out (per page)"; price = 10; isCustom = false }),
      (5, { id = 5; name = "Color Print Out (per page)"; price = 15; isCustom = false }),
      (6, { id = 6; name = "Password Photo 6 pcs"; price = 30; isCustom = false }),
      (7, { id = 7; name = "Password Photo 12 pcs"; price = 50; isCustom = false }),
    ];
  };

  let serviceItems = Map.fromArray<Nat, ServiceItem>(initialServiceItems());

  var nextServiceItemId = 8;
  var nextBillId = 1;
  let bills = Map.empty<Nat, Bill>();

  public query ({ caller }) func getAllServiceItems() : async [ServiceItem] {
    serviceItems.values().toArray().sort();
  };

  public shared ({ caller }) func addCustomServiceItem(name : Text, price : Nat) : async ServiceItem {
    let newItem : ServiceItem = {
      id = nextServiceItemId;
      name;
      price;
      isCustom = true;
    };

    serviceItems.add(nextServiceItemId, newItem);
    nextServiceItemId += 1;
    newItem;
  };

  public shared ({ caller }) func deleteCustomServiceItem(id : Nat) : async () {
    switch (serviceItems.get(id)) {
      case (null) { Runtime.trap("Service item does not exist") };
      case (?item) {
        if (not item.isCustom) {
          Runtime.trap("Cannot delete non-custom service item");
        };
        serviceItems.remove(id);
      };
    };
  };

  public shared ({ caller }) func createBill(lineItems : [(Nat, Nat)]) : async Bill {
    var total = 0;

    let billId = nextBillId;
    nextBillId += 1;

    let items = lineItems.map(func((itemId, quantity)) {
      let serviceItem = switch (serviceItems.get(itemId)) {
        case (null) { Runtime.trap("Service item not found") };
        case (?item) { item };
      };

      total += serviceItem.price * quantity;

      {
        itemId;
        name = serviceItem.name;
        price = serviceItem.price;
        quantity;
      };
    });

    let bill : Bill = {
      id = billId;
      items;
      total;
      createdAt = Time.now();
    };

    bills.add(billId, bill);
    bill;
  };

  public query ({ caller }) func getAllBills() : async [Bill] {
    bills.values().toArray();
  };

  public query ({ caller }) func getBill(id : Nat) : async Bill {
    switch (bills.get(id)) {
      case (null) { Runtime.trap("Bill does not exist") };
      case (?bill) { bill };
    };
  };

  public query ({ caller }) func getServiceItem(id : Nat) : async ServiceItem {
    switch (serviceItems.get(id)) {
      case (null) { Runtime.trap("Service item does not exist") };
      case (?item) { item };
    };
  };
};
