using { cuid, managed } from '@sap/cds/common';
namespace my.sales;

entity Customer : cuid, managed {
    key ID : UUID;
      name  : String(120);
      email : String(120);
}