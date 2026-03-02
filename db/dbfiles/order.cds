using { cuid, managed, Currency } from '@sap/cds/common';
namespace my.sales;
using { my.sales.Customer } from './customer';
using { my.sales.Product } from './product';


entity Order :  cuid,managed {
      key ID : UUID;
      customer : Association to Customer;
      total    : Decimal(15,2) default 0;
      currency : Currency;
      items    : Composition of many OrderItem on items.parent = $self;
}

entity OrderItem : cuid,managed {
  key ID       : UUID;
      parent   : Association to Order;
      product  : Association to Product;
      quantity : Integer @assert.range: [1, 100000];
      price    : Decimal(15,2);
      amount   : Decimal(15,2) = quantity * price;
}