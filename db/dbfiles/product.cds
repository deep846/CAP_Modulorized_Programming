using { cuid, managed } from '@sap/cds/common';
namespace my.sales;

@Capabilities.Insertable: true
@Capabilities.Updatable: true
@Capabilities.Deletable: true
entity Product : cuid,managed {
    key ID : UUID;
      code  : String(30);
      name  : String(120);
      price : Decimal(15,2);
  // Add more attributes as required
}