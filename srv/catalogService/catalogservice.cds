using {my.sales as sales} from '../../db';

@path: 'MySalseOrder'
service SalesService {
    entity Customer as projection on sales.Customer;
    entity Order as projection on sales.Order;
    entity orderItem as projection on sales.OrderItem;
    entity Product as projection on sales.Product;
}