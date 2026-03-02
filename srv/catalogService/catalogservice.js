const cds = require('@sap/cds')
const customerOperation = require('../customLogic/customerOperations')

class SalesService extends cds.ApplicationService {

    init(){
        console.log("reading......")
        const {Customer} = this.entities;
        this.on('READ',Customer,customerOperation.ReadCustomer);
        this.on('CREATE',Customer,customerOperation.insertCustomer);
        this.on('DELETE',Customer,customerOperation.deleteCustomer);
        return super.init();
    }
}

module.exports = {SalesService};